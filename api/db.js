const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

// Legge la password del database da variabile d'ambiente oppure dal file secret locale
function leggiPasswordDb() {
  if (process.env.DB_PASSWORD) {
    return process.env.DB_PASSWORD;
  }

  const percorsoSecret = path.join(__dirname, '..', 'secrets', 'db_password.txt');
  if (fs.existsSync(percorsoSecret)) {
    return fs.readFileSync(percorsoSecret, 'utf8').trim();
  }

  throw new Error('Password del database non configurata (DB_PASSWORD o secrets/db_password.txt mancante)');
}

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || 'academy',
  user: process.env.DB_USER || 'academy_user',
  password: leggiPasswordDb(),
});

// Esegue una callback all'interno di una transazione PostgreSQL sulla stessa connessione
async function eseguiInTransazione(azione) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const risultato = await azione(client);
    await client.query('COMMIT');
    return risultato;
  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch {
      // Ignora eventuali errori secondari durante il rollback
    }
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { pool, eseguiInTransazione };
