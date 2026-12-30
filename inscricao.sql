-- Inscrição pelos próprios participantes. Cole no SQL Editor do Supabase e clique em Run.
-- Rode depois do placar.sql. Não precisa trocar nada, não mexe na senha e não apaga placares.
-- Pode rodar de novo quando quiser.

-- Cada aparelho cria uma chave secreta. O código da inscrição é calculado a partir dela,
-- então só quem tem a chave consegue mudar ou cancelar aquela inscrição.
create or replace function public.placar_codigo(chave text) returns text
language sql immutable set search_path = '' as $$
  select 'p' || left(encode(extensions.digest($1, 'sha256'), 'hex'), 24);
$$;

-- Abertas se o organizador abriu; sem escolha dele, só enquanto não há campeonato.
create or replace function public.placar_abertas() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select (d.data->>'aberta')::boolean from public.placar_docs d where d.col = 'entry' and d.id = 'opt'),
    not exists (select 1 from public.placar_docs d where d.col = 'camp' and d.id = 'atual'));
$$;

create or replace function public.placar_inscrever(chave text, nome text, bonecos jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare
  codigo text; limpo text; outros int; ordem int;
begin
  if chave is null or length(chave) not between 32 and 100 then
    raise exception 'Não foi possível identificar este aparelho.';
  end if;
  -- Uma inscrição por vez, para não passar do limite nem repetir nome.
  perform pg_advisory_xact_lock(748213);
  if not public.placar_abertas() then raise exception 'As inscrições estão fechadas.'; end if;
  limpo := btrim(regexp_replace(coalesce(nome, ''), '\s+', ' ', 'g'));
  if length(limpo) not between 1 and 16 then raise exception 'O nome precisa ter de 1 a 16 letras.'; end if;
  if bonecos is null or jsonb_typeof(bonecos) <> 'array' or jsonb_array_length(bonecos) <> 3
     or exists (select 1 from jsonb_array_elements(bonecos) b where jsonb_typeof(b) <> 'string' or length(btrim(b #>> '{}')) not between 1 and 24)
     or (select count(distinct lower(btrim(b))) from jsonb_array_elements_text(bonecos) b) <> 3 then
    raise exception 'Escolha 3 personagens diferentes.';
  end if;
  codigo := public.placar_codigo(chave);
  if exists (select 1 from public.placar_docs d where d.col = 'entry' and d.id not in (codigo, 'opt', 'regras')
             and lower(btrim(d.data->>'n')) = lower(limpo)) then
    raise exception 'Já tem alguém inscrito com esse nome.';
  end if;
  select count(*) filter (where btrim(coalesce(d.data->>'n', '')) <> ''),
         coalesce(max(case when jsonb_typeof(d.data->'k') = 'number' then (d.data->>'k')::numeric end), -1)::int + 1
    into outros, ordem
    from public.placar_docs d where d.col = 'entry' and d.id not in (codigo, 'opt', 'regras');
  if outros >= 16 then raise exception 'As 16 vagas já foram preenchidas.'; end if;
  insert into public.placar_docs as d (col, id, data)
  values ('entry', codigo, jsonb_build_object('n', limpo, 'c', bonecos, 'k', ordem))
  on conflict (col, id) do update
    set data = d.data || jsonb_build_object('n', limpo, 'c', bonecos), updated_at = now();
  return codigo;
end $$;

create or replace function public.placar_desistir(chave text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.placar_abertas() then
    raise exception 'As inscrições estão fechadas. Fale com o organizador.';
  end if;
  delete from public.placar_docs d where d.col = 'entry' and d.id = public.placar_codigo(chave);
end $$;

revoke all on function public.placar_codigo(text), public.placar_abertas(), public.placar_inscrever(text, text, jsonb), public.placar_desistir(text) from public, anon, authenticated;
grant execute on function public.placar_inscrever(text, text, jsonb), public.placar_desistir(text) to anon;
