import { Client } from "pg";

// Abre uma conexão por consulta e a fecha logo depois, para que nenhuma
// conexão fique esquecida aberta no banco.
async function query(queryObject) {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  });

  await client.connect();
  try {
    return await client.query(queryObject);
  } finally {
    await client.end();
  }
}

const database = { query };

export default database;
