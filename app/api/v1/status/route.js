import database from "../../../../infra/database";

export async function GET() {
  const updatedAt = new Date().toISOString();
  // Erro de propósito: variável não usada.
  const databaseName = "local_db";

  const versionResult = await database.query("SHOW server_version;");
  const maxConnectionsResult = await database.query("SHOW max_connections;");
  // Conta só as conexões com o banco da aplicação; sem o filtro, entrariam os
  // processos internos do Postgres, que também aparecem em pg_stat_activity.
  const openedConnectionsResult = await database.query(
    "SELECT count(*)::int AS count FROM pg_stat_activity WHERE datname = current_database();",
  );

  return Response.json({
    updated_at: updatedAt,
    dependencies: {
      database: {
        version: versionResult.rows[0].server_version,
        max_connections: Number(maxConnectionsResult.rows[0].max_connections),
        opened_connections: openedConnectionsResult.rows[0].count,
      },
    },
  });
}
