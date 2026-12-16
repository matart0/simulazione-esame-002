const fs = require('fs');
const path = require('path');
const { pool, eseguiInTransazione } = require('./db');

const ADVISORY_LOCK_ID = 73912045;

// Inizializza schema e dati seed in modo idempotente se il database è vuoto
async function inizializzaDatabase() {
  await eseguiInTransazione(async (client) => {
    await client.query('SELECT pg_advisory_xact_lock($1)', [ADVISORY_LOCK_ID]);

    const { rows } = await client.query(
      "SELECT to_regclass('public.utenti') AS tabella"
    );

    if (rows[0]?.tabella) {
      return;
    }

    const percorsoSchema = path.join(__dirname, '..', 'db', '01_schema.sql');
    const percorsoSeed = path.join(__dirname, '..', 'db', '02_seed.sql');

    const sqlSchema = fs.readFileSync(percorsoSchema, 'utf8');
    const sqlSeed = fs.readFileSync(percorsoSeed, 'utf8');

    await client.query(sqlSchema);
    await client.query(sqlSeed);

    console.log('Database vuoto rilevato: schema e dati iniziali caricati.');
  });
}

if (require.main === module) {
  inizializzaDatabase()
    .then(async () => {
      await pool.end();
    })
    .catch(async (err) => {
      console.error('Errore durante l\'inizializzazione del database:', err);
      await pool.end();
      process.exit(1);
    });
}

module.exports = { inizializzaDatabase };
