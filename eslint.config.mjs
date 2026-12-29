import { defineConfig, globalIgnores } from "eslint/config";
import js from "@eslint/js";
import vitest from "@vitest/eslint-plugin";
import nextVitals from "eslint-config-next/core-web-vitals";
import prettier from "eslint-config-prettier/flat";

// Métodos do `vi` que criam mocks, spies, stubs ou relógios falsos. Os testes
// acessam o servidor e o banco de verdade, sem mocks (veja o AGENTS.md).
const MOCK_METHODS = [
  "mock",
  "doMock",
  "importMock",
  "fn",
  "spyOn",
  "mockObject",
  "when",
  "stubGlobal",
  "stubEnv",
  "useFakeTimers",
  "setSystemTime",
];
const NO_MOCKS_MESSAGE =
  "Sem mocks: os testes acessam o servidor e o banco de verdade (veja o AGENTS.md).";

const eslintConfig = defineConfig([
  // Regras recomendadas do JavaScript, como na documentação do ESLint 9.
  // Mesmo padrão do lint-staged no package.json.
  {
    files: ["**/*.{js,jsx,mjs,cjs}"],
    plugins: { js },
    extends: ["js/recommended"],
  },
  ...nextVitals,
  // Mesmo padrão do `include` do vitest.config.mjs.
  {
    files: ["tests/**/*.test.js"],
    ...vitest.configs.recommended,
    rules: {
      ...vitest.configs.recommended.rules,
      "vitest/no-restricted-vi-methods": [
        "error",
        Object.fromEntries(
          MOCK_METHODS.map((method) => [method, NO_MOCKS_MESSAGE]),
        ),
      ],
    },
  },
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
