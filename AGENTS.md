# clone-tabnews-ai

Provável clone do [TabNews](https://www.tabnews.com.br), comunidade brasileira de código aberto onde desenvolvedores publicam conteúdos e notícias de tecnologia.

## Convenções

- Next.js com App Router, em JavaScript (sem TypeScript).

## Fluxo de trabalho

- Siga o GitHub Flow: toda mudança nasce numa branch nova, criada a partir da `main` atualizada (`git switch main && git pull` antes de `git switch -c <branch>`), e entra na `main` só por pull request.
- Depois do merge, apague a branch local e a remota, e volte para a `main` atualizada.

## Testes

- Toda rota precisa de um teste E2E, que acessa o servidor e o banco de verdade, sem mocks. O teste fica em `tests/integration/`, no mesmo caminho da rota (ex.: `GET /api/v1/status` em `tests/integration/api/v1/status/get.test.js`), e faz requisições HTTP ao servidor que o `tests/global-setup.js` sobe.
- `npm test` sobe o banco local no Docker (`infra/compose.yaml`), faz o build e roda os testes.
