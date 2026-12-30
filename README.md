# Placar Strive

Placar de campeonato de Guilty Gear Strive. Quem tem o link acompanha ao vivo, sem conta; só quem tem a senha do organizador marca.

Site: https://cerolazkto.github.io/placar-strive/

## Colocar no ar

1. **Banco:** abra `placar.sql`, copie para o **SQL Editor** do Supabase, troque a senha na linha indicada e clique em **Run**. Não salve a senha aqui.
   Depois rode também o `inscricao.sql`, sem trocar nada, para as pessoas se inscreverem pelo site.
2. **Repositório público:** Settings → General → Danger Zone → Change visibility (o GitHub Pages gratuito só funciona em repositório público).
3. **Site:** Settings → Pages → Source: *Deploy from a branch*, branch `main`, pasta `/ (root)`, Save.

No fim da página, **Sou o organizador** pede a senha. Para trocar a senha, rode o SQL de novo com outra. No plano gratuito, o Supabase pausa o projeto após 7 dias sem uso; reative pelo painel.

## Inscrições

Na aba **Participar**, cada pessoa põe o nome e os personagens. O organizador escolhe, antes de começar, se o campeonato é com 3 personagens por jogador ou com 1. A inscrição fica ligada ao aparelho dela: ninguém mais consegue mudar, só o organizador. As inscrições fecham quando o campeonato começa e podem ser abertas ou fechadas na tela do organizador. Na aba **Regras**, o organizador edita o texto.

## Mexer no código

`index.html` é a tela e `src/` é a ligação com o banco. Mudou algo em `src/`, rode `npm install && npm run build` para refazer o `app.js`. Testes: `npm test`. O endereço do Supabase fica em `src/config.js`.

Artes oficiais de Guilty Gear -Strive-, © ARC SYSTEM WORKS.

Se alguém sair no meio, o organizador usa **Encerrar campeonato**: marca quem saiu e sorteia de novo com quem ficou. Os placares do campeonato encerrado saem da tela. A final tem visual próprio, e quem vence ganha uma tela de vitória que aparece para todos que estiverem no placar.
