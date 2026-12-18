import { Client } from "pg";

// Abre uma conexão por consulta e a fecha logo depois, para que nenhuma
// conexão fique esquecida aberta no banco.
async function query(queryObject) {
  const client = new Client(getClientConfig());

  await client.connect();
  try {
    return await client.query(queryObject);
  } finally {
    await client.end();
  }
}

// Na Vercel, a DATABASE_URL do Neon traz tudo numa string só; sem ela (no
// banco local do Docker e nos testes), valem as credenciais separadas.
function getClientConfig() {
  if (process.env.DATABASE_URL) {
    return {
      connectionString: process.env.DATABASE_URL,
      // Liga o SSL, verificando o certificado do servidor, quando a URL não
      // diz nada: um banco remoto não deve ser acessado sem criptografia. O
      // sslmode da URL, quando existe, vence (ex.: sslmode=disable desliga).
      ssl: true,
    };
  }

  return {
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  };
}

const database = { query };

export default database;
