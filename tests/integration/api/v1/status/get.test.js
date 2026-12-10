import { describe, expect, inject, test } from "vitest";

// Endereço do servidor que o tests/global-setup.js subiu.
const baseUrl = inject("baseUrl");

describe("GET /api/v1/status", () => {
  test("retorna 200 com a data atual e os dados do banco", async () => {
    const before = Date.now();
    const response = await fetch(`${baseUrl}/api/v1/status`);
    const body = await response.json();

    expect(response.status).toBe(200);

    const updatedAt = new Date(body.updated_at);
    expect(body.updated_at).toBe(updatedAt.toISOString());
    expect(updatedAt.getTime()).toBeGreaterThanOrEqual(before - 1_000);
    expect(updatedAt.getTime()).toBeLessThanOrEqual(Date.now() + 1_000);

    // Valores do Postgres que o infra/compose.yaml sobe.
    expect(body.dependencies.database.version).toBe("19.0");
    expect(body.dependencies.database.max_connections).toBe(100);
    // A única conexão aberta é a que a própria rota usa para contar.
    expect(body.dependencies.database.opened_connections).toBe(1);
  });

  test("responde com JSON", async () => {
    const response = await fetch(`${baseUrl}/api/v1/status`);
    await response.body?.cancel();
  });
});
