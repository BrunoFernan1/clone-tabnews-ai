import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.js"],
    // Sobe o servidor de produção do Next antes dos testes e o desliga no fim.
    globalSetup: ["tests/global-setup.js"],
    // A home espera a API do TabNews responder (até 5 s de timeout) antes de
    // terminar de enviar o HTML.
    testTimeout: 15_000,
    // Falha o teste que termina sem executar nenhum `expect`.
    expect: {
      requireAssertions: true,
    },
  },
});
