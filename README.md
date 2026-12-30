# Placar Strive

Placar de campeonato de Guilty Gear Strive. Quem tem o link acompanha ao vivo, sem conta; só quem tem a senha do organizador marca.

Site: https://cerolazkto.github.io/placar-strive/

## Colocar no ar

1. **Banco:** abra `placar.sql`, copie para o **SQL Editor** do Supabase, troque a senha na linha indicada e clique em **Run**. Não salve a senha aqui.
2. **Repositório público:** Settings → General → Danger Zone → Change visibility (o GitHub Pages gratuito só funciona em repositório público).
3. **Site:** Settings → Pages → Source: *Deploy from a branch*, branch `main`, pasta `/ (root)`, Save.

No fim da página, **Sou o organizador** pede a senha. Para trocar a senha, rode o SQL de novo com outra. No plano gratuito, o Supabase pausa o projeto após 7 dias sem uso; reative pelo painel.

## Mexer no código

`index.html` é a tela e `src/` é a ligação com o banco. Mudou algo em `src/`, rode `npm install && npm run build` para refazer o `app.js`. Testes: `npm test`. O endereço do Supabase fica em `src/config.js`.

Artes oficiais de Guilty Gear -Strive-, © ARC SYSTEM WORKS.
