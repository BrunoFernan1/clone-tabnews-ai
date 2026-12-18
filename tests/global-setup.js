import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { parseEnv } from "node:util";
import { Client } from "pg";

const require = createRequire(import.meta.url);
const NEXT_BIN = require.resolve("next/dist/bin/next");

const HOSTNAME = "127.0.0.1";
const STARTUP_TIMEOUT_MS = 30_000;
const DATABASE_TIMEOUT_MS = 30_000;
const SHUTDOWN_TIMEOUT_MS = 5_000;

// Roda uma vez antes de todos os testes: espera o banco local, sobe o build de
// produção com `next start` e devolve a função que o Vitest chama no fim para
// desligá-lo, mesmo quando algum teste falha.
export default async function setup(project) {
  // O `next start` roda em modo produção e não lê o .env.development; as
  // credenciais do banco local são passadas ao servidor pelo ambiente.
  const env = {
    ...process.env,
    ...parseEnv(
      readFileSync(join(project.config.root, ".env.development"), "utf8"),
    ),
  };

  await waitForDatabase(env);

  // Uma porta livre evita conflito com um `next dev` aberto na 3000 e garante
  // que os testes não batam, sem querer, em outro servidor.
  const port = await getFreePort();
  const baseUrl = `http://${HOSTNAME}:${port}`;

  // Chama o binário do Next direto com o Node, sem npm/npx no meio, para que o
  // processo filho seja o próprio servidor e matá-lo baste para desligá-lo.
  const server = spawn(
    process.execPath,
    [NEXT_BIN, "start", "--hostname", HOSTNAME, "--port", String(port)],
    { cwd: project.config.root, env, stdio: ["ignore", "pipe", "pipe"] },
  );

  // A saída do servidor só aparece se ele não conseguir subir.
  let output = "";
  server.stdout.on("data", (chunk) => (output += chunk));
  server.stderr.on("data", (chunk) => (output += chunk));

  try {
    await waitForServer(server, baseUrl);
  } catch (error) {
    await stopServer(server);
    throw new Error(`${error.message}\n\nSaída do next start:\n${output}`);
  }

  project.provide("baseUrl", baseUrl);

  return () => stopServer(server);
}

async function getFreePort() {
  const probe = createServer();
  probe.listen(0, HOSTNAME);
  await once(probe, "listening");
  const { port } = probe.address();
  probe.close();
  await once(probe, "close");
  return port;
}

// Logo depois do `docker compose up`, o Postgres ainda leva alguns segundos
// para aceitar conexões.
async function waitForDatabase(env) {
  const deadline = Date.now() + DATABASE_TIMEOUT_MS;
  let lastError;

  while (Date.now() < deadline) {
    const client = new Client({
      host: env.POSTGRES_HOST,
      port: env.POSTGRES_PORT,
      user: env.POSTGRES_USER,
      password: env.POSTGRES_PASSWORD,
      database: env.POSTGRES_DB,
      connectionTimeoutMillis: 1_000,
    });

    try {
      await client.connect();
      await client.query("SELECT 1;");
      return;
    } catch (error) {
      lastError = error;
      await sleep(200);
    } finally {
      await client.end().catch(() => {});
    }
  }

  throw new Error(
    `O banco não aceitou conexões em ${DATABASE_TIMEOUT_MS / 1000} s ` +
      // Com a porta fechada, o Node lança um AggregateError sem mensagem, só
      // com o código (ECONNREFUSED).
      `(${env.POSTGRES_HOST}:${env.POSTGRES_PORT}): ` +
      `${lastError?.message || lastError?.code}. ` +
      "Rode `npm run services:up` antes, ou use `npm test`, que já sobe o banco.",
  );
}

async function waitForServer(server, baseUrl) {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (hasExited(server)) {
      throw new Error(
        `O next start terminou antes de ficar pronto (código ${server.exitCode}). ` +
          "Rode `npm run build` antes, ou use `npm test`, que já faz o build.",
      );
    }

    try {
      // Qualquer resposta HTTP indica que o servidor já está aceitando
      // conexões; o status de cada página é verificado nos testes.
      const response = await fetch(baseUrl, {
        signal: AbortSignal.timeout(1_000),
      });
      await response.body?.cancel();
      return;
    } catch {
      await sleep(200);
    }
  }

  throw new Error(
    `O next start não respondeu em ${STARTUP_TIMEOUT_MS / 1000} s em ${baseUrl}.`,
  );
}

async function stopServer(server) {
  if (hasExited(server)) {
    return;
  }

  const exited = once(server, "exit");
  server.kill("SIGTERM");
  // Se o servidor não encerrar sozinho a tempo, força.
  const forceKill = setTimeout(
    () => server.kill("SIGKILL"),
    SHUTDOWN_TIMEOUT_MS,
  );
  await exited;
  clearTimeout(forceKill);
}

function hasExited(server) {
  return server.exitCode !== null || server.signalCode !== null;
}
