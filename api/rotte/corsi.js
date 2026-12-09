const express = require('express');
const { pool } = require('../db');
const {
  richiediAutenticazione,
  richiediReferente,
} = require('../middleware/autenticazione');

const router = express.Router();

// Tutte le operazioni sul catalogo corsi sono riservate ai referenti Academy
router.use(richiediAutenticazione, richiediReferente);

function analizzaIdPositivo(valore) {
  const id = Number(valore);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validaDatiCorso(corpo, valoriPredefiniti = {}) {
  const titolo = typeof corpo.titolo === 'string' ? corpo.titolo.trim() : '';
  const descrizione =
    typeof corpo.descrizione === 'string'
      ? corpo.descrizione.trim()
      : (valoriPredefiniti.descrizione ?? '');
  const categoria = typeof corpo.categoria === 'string' ? corpo.categoria.trim() : '';
  const durataOre = Number(corpo.durata_ore);

  if (!titolo) {
    return { errore: 'Il titolo del corso è obbligatorio' };
  }
  if (!categoria) {
    return { errore: 'La categoria del corso è obbligatoria' };
  }
  if (!Number.isFinite(durataOre) || durataOre <= 0) {
    return { errore: 'La durata prevista deve essere un numero maggiore di zero' };
  }

  let obbligatorio = valoriPredefiniti.obbligatorio ?? false;
  if (corpo.obbligatorio !== undefined) {
    if (typeof corpo.obbligatorio !== 'boolean') {
      return { errore: 'Il campo obbligatorio deve essere booleano' };
    }
    obbligatorio = corpo.obbligatorio;
  }

  let attivo = valoriPredefiniti.attivo ?? true;
  if (corpo.attivo !== undefined) {
    if (typeof corpo.attivo !== 'boolean') {
      return { errore: 'Il campo attivo deve essere booleano' };
    }
    attivo = corpo.attivo;
  }

  return {
    dati: {
      titolo,
      descrizione,
      categoria,
      durata_ore: durataOre,
      obbligatorio,
      attivo,
    },
  };
}

// Elenco corsi con filtri opzionali per categoria e stato attivo
router.get('/', async (req, res, next) => {
  try {
    const condizioni = [];
    const parametri = [];

    if (req.query.categoria !== undefined && String(req.query.categoria).trim() !== '') {
      parametri.push(String(req.query.categoria).trim());
      condizioni.push(`LOWER(c.categoria) = LOWER($${parametri.length})`);
    }

    if (req.query.attivo !== undefined && req.query.attivo !== '') {
      const valoreAttivo = String(req.query.attivo).toLowerCase();
      if (valoreAttivo !== 'true' && valoreAttivo !== 'false') {
        return res.status(400).json({ errore: 'Il filtro attivo deve essere true o false' });
      }
      parametri.push(valoreAttivo === 'true');
      condizioni.push(`c.attivo = $${parametri.length}`);
    }

    const clausolaWhere = condizioni.length > 0 ? `WHERE ${condizioni.join(' AND ')}` : '';
    const risultato = await pool.query(
      `SELECT
         c.id,
         c.titolo,
         c.descrizione,
         c.categoria,
         c.durata_ore::float AS durata_ore,
         c.obbligatorio,
         c.attivo,
         COUNT(a.id)::int AS numero_assegnazioni
       FROM corsi c
       LEFT JOIN assegnazioni_corsi a ON a.corso_id = c.id
       ${clausolaWhere}
       GROUP BY c.id
       ORDER BY c.id ASC`,
      parametri
    );

    return res.status(200).json(risultato.rows);
  } catch (err) {
    return next(err);
  }
});

// Dettaglio singolo corso
router.get('/:id', async (req, res, next) => {
  try {
    const id = analizzaIdPositivo(req.params.id);
    if (!id) {
      return res.status(400).json({ errore: 'ID corso non valido' });
    }

    const risultato = await pool.query(
      `SELECT
         c.id,
         c.titolo,
         c.descrizione,
         c.categoria,
         c.durata_ore::float AS durata_ore,
         c.obbligatorio,
         c.attivo,
         COUNT(a.id)::int AS numero_assegnazioni
       FROM corsi c
       LEFT JOIN assegnazioni_corsi a ON a.corso_id = c.id
       WHERE c.id = $1
       GROUP BY c.id`,
      [id]
    );

    if (risultato.rows.length === 0) {
      return res.status(404).json({ errore: 'Corso non trovato' });
    }

    return res.status(200).json(risultato.rows[0]);
  } catch (err) {
    return next(err);
  }
});

// Creazione nuovo corso
router.post('/', async (req, res, next) => {
  try {
    const validazione = validaDatiCorso(req.body);
    if (validazione.errore) {
      return res.status(400).json({ errore: validazione.errore });
    }

    const { titolo, descrizione, categoria, durata_ore, obbligatorio, attivo } = validazione.dati;
    const risultato = await pool.query(
      `INSERT INTO corsi (titolo, descrizione, categoria, durata_ore, obbligatorio, attivo)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, titolo, descrizione, categoria, durata_ore::float AS durata_ore, obbligatorio, attivo`,
      [titolo, descrizione, categoria, durata_ore, obbligatorio, attivo]
    );

    return res.status(201).json(risultato.rows[0]);
  } catch (err) {
    if (err.code === '23514') {
      return res.status(400).json({ errore: 'Dati del corso non validi' });
    }
    return next(err);
  }
});

// Modifica corso esistente
router.put('/:id', async (req, res, next) => {
  try {
    const id = analizzaIdPositivo(req.params.id);
    if (!id) {
      return res.status(400).json({ errore: 'ID corso non valido' });
    }

    const esistente = await pool.query(
      'SELECT id, descrizione, obbligatorio, attivo FROM corsi WHERE id = $1',
      [id]
    );
    if (esistente.rows.length === 0) {
      return res.status(404).json({ errore: 'Corso non trovato' });
    }

    const validazione = validaDatiCorso(req.body, esistente.rows[0]);
    if (validazione.errore) {
      return res.status(400).json({ errore: validazione.errore });
    }

    const { titolo, descrizione, categoria, durata_ore, obbligatorio, attivo } = validazione.dati;
    const risultato = await pool.query(
      `UPDATE corsi
       SET titolo = $1,
           descrizione = $2,
           categoria = $3,
           durata_ore = $4,
           obbligatorio = $5,
           attivo = $6
       WHERE id = $7
       RETURNING id, titolo, descrizione, categoria, durata_ore::float AS durata_ore, obbligatorio, attivo`,
      [titolo, descrizione, categoria, durata_ore, obbligatorio, attivo, id]
    );

    return res.status(200).json(risultato.rows[0]);
  } catch (err) {
    if (err.code === '23514') {
      return res.status(400).json({ errore: 'Dati del corso non validi' });
    }
    return next(err);
  }
});

// Disattivazione corso (mantiene lo storico ma impedisce nuove assegnazioni)
router.put('/:id/disattiva', async (req, res, next) => {
  try {
    const id = analizzaIdPositivo(req.params.id);
    if (!id) {
      return res.status(400).json({ errore: 'ID corso non valido' });
    }

    const risultato = await pool.query(
      `UPDATE corsi
       SET attivo = FALSE
       WHERE id = $1
       RETURNING id, titolo, descrizione, categoria, durata_ore::float AS durata_ore, obbligatorio, attivo`,
      [id]
    );

    if (risultato.rows.length === 0) {
      return res.status(404).json({ errore: 'Corso non trovato' });
    }

    return res.status(200).json(risultato.rows[0]);
  } catch (err) {
    return next(err);
  }
});

// Eliminazione corso (bloccata se esistono assegnazioni collegate)
router.delete('/:id', async (req, res, next) => {
  try {
    const id = analizzaIdPositivo(req.params.id);
    if (!id) {
      return res.status(400).json({ errore: 'ID corso non valido' });
    }

    const esistente = await pool.query('SELECT id FROM corsi WHERE id = $1', [id]);
    if (esistente.rows.length === 0) {
      return res.status(404).json({ errore: 'Corso non trovato' });
    }

    const assegnazioni = await pool.query(
      'SELECT 1 FROM assegnazioni_corsi WHERE corso_id = $1 LIMIT 1',
      [id]
    );
    if (assegnazioni.rows.length > 0) {
      return res.status(409).json({
        errore: 'Impossibile eliminare il corso perché ha assegnazioni collegate',
      });
    }

    await pool.query('DELETE FROM corsi WHERE id = $1', [id]);
    return res.status(200).json({ messaggio: 'Corso eliminato con successo' });
  } catch (err) {
    if (err.code === '23503') {
      return res.status(409).json({
        errore: 'Impossibile eliminare il corso perché ha assegnazioni collegate',
      });
    }
    return next(err);
  }
});

module.exports = router;
