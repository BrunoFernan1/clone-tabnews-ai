# clone-tabnews-ai

Provável clone do [TabNews](https://www.tabnews.com.br), comunidade brasileira de código aberto onde desenvolvedores publicam conteúdos e notícias de tecnologia.

## Convenções

- Next.js com App Router, em JavaScript (sem TypeScript).

## Testes

- Toda rota precisa de um teste E2E, que acessa o servidor e o banco de verdade, sem mocks. O teste fica em `tests/integration/`, no mesmo caminho da rota (ex.: `GET /api/v1/status` em `tests/integration/api/v1/status/get.test.js`), e faz requisições HTTP ao servidor que o `tests/global-setup.js` sobe.
- `npm test` sobe o banco local no Docker (`infra/compose.yaml`), faz o build e roda os testes.
