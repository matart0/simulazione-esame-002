const express = require('express');
const { pool, eseguiInTransazione } = require('../db');
const {
  richiediAutenticazione,
  richiediReferente,
} = require('../middleware/autenticazione');

const router = express.Router();

router.use(richiediAutenticazione);

const STATI_VALIDI = ['Assegnato', 'Completato', 'Scaduto', 'Annullato'];
const REGEX_DATA = /^\d{4}-\d{2}-\d{2}$/;

function analizzaIdPositivo(valore) {
  const id = Number(valore);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function dataValida(str) {
  if (typeof str !== 'string' || !REGEX_DATA.test(str)) {
    return false;
  }
  const [anno, mese, giorno] = str.split('-').map(Number);
  const data = new Date(Date.UTC(anno, mese - 1, giorno));
  return (
    data.getUTCFullYear() === anno &&
    data.getUTCMonth() === mese - 1 &&
    data.getUTCDate() === giorno
  );
}

function dataOggiLocale() {
  const oggi = new Date();
  const anno = oggi.getFullYear();
  const mese = String(oggi.getMonth() + 1).padStart(2, '0');
  const giorno = String(oggi.getDate()).padStart(2, '0');
  return `${anno}-${mese}-${giorno}`;
}

// Aggiorna a 'Scaduto' le assegnazioni in corso la cui scadenza è passata
async function aggiornaAssegnazioniScadute() {
  await pool.query(
    `UPDATE assegnazioni_corsi
     SET stato = 'Scaduto'
     WHERE stato = 'Assegnato' AND data_scadenza < CURRENT_DATE`
  );
}

const SELECT_ASSEGNAZIONE = `
  SELECT
    a.id,
    a.corso_id,
    a.dipendente_id,
    TO_CHAR(a.data_assegnazione, 'YYYY-MM-DD') AS data_assegnazione,
    TO_CHAR(a.data_scadenza, 'YYYY-MM-DD') AS data_scadenza,
    a.stato,
    TO_CHAR(a.data_completamento, 'YYYY-MM-DD') AS data_completamento,
    c.titolo AS corso_titolo,
    c.descrizione AS corso_descrizione,
    c.categoria AS corso_categoria,
    c.durata_ore::float AS corso_durata_ore,
    c.obbligatorio AS corso_obbligatorio,
    c.attivo AS corso_attivo,
    u.nome AS dipendente_nome,
    u.cognome AS dipendente_cognome,
    u.email AS dipendente_email
  FROM assegnazioni_corsi a
  JOIN corsi c ON c.id = a.corso_id
  JOIN utenti u ON u.id = a.dipendente_id
`;

async function caricaAssegnazioneCompleta(id, db = pool, { blocca = false } = {}) {
  const clausolaLock = blocca ? ' FOR UPDATE OF a' : '';
  const risultato = await db.query(`${SELECT_ASSEGNAZIONE} WHERE a.id = $1${clausolaLock}`, [id]);
  return risultato.rows[0] || null;
}

// Elenco assegnazioni con filtri (il dipendente vede solo le proprie)
router.get('/', async (req, res, next) => {
  try {
    await aggiornaAssegnazioniScadute();

    const condizioni = [];
    const parametri = [];

    if (req.utente.ruolo === 'dipendente') {
      parametri.push(req.utente.id);
      condizioni.push(`a.dipendente_id = $${parametri.length}`);
    } else if (req.query.dipendente_id !== undefined && String(req.query.dipendente_id).trim() !== '') {
      const dipendenteId = analizzaIdPositivo(req.query.dipendente_id);
      if (!dipendenteId) {
        return res.status(400).json({ errore: 'ID dipendente non valido' });
      }
      parametri.push(dipendenteId);
      condizioni.push(`a.dipendente_id = $${parametri.length}`);
    }

    if (req.query.stato !== undefined && String(req.query.stato).trim() !== '') {
      const stato = String(req.query.stato).trim();
      if (!STATI_VALIDI.includes(stato)) {
        return res.status(400).json({ errore: 'Stato assegnazione non valido' });
      }
      parametri.push(stato);
      condizioni.push(`a.stato = $${parametri.length}`);
    }

    if (req.query.categoria !== undefined && String(req.query.categoria).trim() !== '') {
      parametri.push(String(req.query.categoria).trim());
      condizioni.push(`LOWER(c.categoria) = LOWER($${parametri.length})`);
    }

    if (req.query.corso_id !== undefined && String(req.query.corso_id).trim() !== '') {
      const corsoId = analizzaIdPositivo(req.query.corso_id);
      if (!corsoId) {
        return res.status(400).json({ errore: 'ID corso non valido' });
      }
      parametri.push(corsoId);
      condizioni.push(`a.corso_id = $${parametri.length}`);
    }

    if (req.query.scadenza !== undefined && String(req.query.scadenza).trim() !== '') {
      const scadenza = String(req.query.scadenza).trim();
      if (scadenza === 'scaduti') {
        condizioni.push('a.data_scadenza < CURRENT_DATE');
      } else if (scadenza === 'in_scadenza') {
        condizioni.push(
          "a.data_scadenza >= CURRENT_DATE AND a.data_scadenza <= CURRENT_DATE + INTERVAL '7 days'"
        );
      } else if (scadenza === 'futuri') {
        condizioni.push('a.data_scadenza >= CURRENT_DATE');
      } else if (dataValida(scadenza)) {
        parametri.push(scadenza);
        condizioni.push(`a.data_scadenza <= $${parametri.length}::date`);
      } else {
        return res.status(400).json({
          errore: 'Filtro scadenza non valido (valori: scaduti, in_scadenza, futuri o data YYYY-MM-DD)',
        });
      }
    }

    const clausolaWhere = condizioni.length > 0 ? `WHERE ${condizioni.join(' AND ')}` : '';
    const risultato = await pool.query(
      `${SELECT_ASSEGNAZIONE} ${clausolaWhere} ORDER BY a.data_scadenza ASC, a.id DESC`,
      parametri
    );

    return res.status(200).json(risultato.rows);
  } catch (err) {
    return next(err);
  }
});

// Dettaglio singola assegnazione (controllo appartenenza per i dipendenti)
router.get('/:id', async (req, res, next) => {
  try {
    await aggiornaAssegnazioniScadute();

    const id = analizzaIdPositivo(req.params.id);
    if (!id) {
      return res.status(400).json({ errore: 'ID assegnazione non valido' });
    }

    const assegnazione = await caricaAssegnazioneCompleta(id);
    if (!assegnazione) {
      return res.status(404).json({ errore: 'Assegnazione non trovata' });
    }

    if (req.utente.ruolo === 'dipendente' && assegnazione.dipendente_id !== req.utente.id) {
      return res.status(403).json({
        errore: 'Non hai i permessi per visualizzare questa assegnazione',
      });
    }

    return res.status(200).json(assegnazione);
  } catch (err) {
    return next(err);
  }
});

// Creazione nuova assegnazione (solo referente; blocca corsi non attivi)
router.post('/', richiediReferente, async (req, res, next) => {
  try {
    const corsoId = analizzaIdPositivo(req.body.corso_id);
    const dipendenteId = analizzaIdPositivo(req.body.dipendente_id);
    const dataAssegnazione =
      req.body.data_assegnazione !== undefined && req.body.data_assegnazione !== ''
        ? String(req.body.data_assegnazione).trim()
        : dataOggiLocale();
    const dataScadenza =
      typeof req.body.data_scadenza === 'string' ? req.body.data_scadenza.trim() : '';

    if (!corsoId) {
      return res.status(400).json({ errore: 'Il corso è obbligatorio' });
    }
    if (!dipendenteId) {
      return res.status(400).json({ errore: 'Il dipendente è obbligatorio' });
    }
    if (!dataValida(dataAssegnazione)) {
      return res.status(400).json({ errore: 'Data di assegnazione non valida (formato YYYY-MM-DD)' });
    }
    if (!dataValida(dataScadenza)) {
      return res.status(400).json({ errore: 'Data di scadenza obbligatoria e valida (formato YYYY-MM-DD)' });
    }
    if (dataScadenza < dataAssegnazione) {
      return res.status(400).json({
        errore: 'La data di scadenza non può essere precedente alla data di assegnazione',
      });
    }

    const corsoRisultato = await pool.query('SELECT id, attivo FROM corsi WHERE id = $1', [corsoId]);
    if (corsoRisultato.rows.length === 0) {
      return res.status(404).json({ errore: 'Corso selezionato non trovato' });
    }
    if (!corsoRisultato.rows[0].attivo) {
      return res.status(400).json({ errore: 'Impossibile assegnare un corso non attivo' });
    }

    const utenteRisultato = await pool.query(
      'SELECT id, ruolo FROM utenti WHERE id = $1',
      [dipendenteId]
    );
    if (utenteRisultato.rows.length === 0 || utenteRisultato.rows[0].ruolo !== 'dipendente') {
      return res.status(400).json({ errore: 'Dipendente non trovato o ruolo non valido' });
    }

    const inserita = await pool.query(
      `INSERT INTO assegnazioni_corsi (corso_id, dipendente_id, data_assegnazione, data_scadenza, stato)
       VALUES ($1, $2, $3, $4, 'Assegnato')
       RETURNING id`,
      [corsoId, dipendenteId, dataAssegnazione, dataScadenza]
    );

    await aggiornaAssegnazioniScadute();
    const completa = await caricaAssegnazioneCompleta(inserita.rows[0].id);
    if (!completa) {
      return res.status(404).json({ errore: 'Assegnazione non trovata' });
    }
    return res.status(201).json(completa);
  } catch (err) {
    if (err.code === '23514') {
      return res.status(400).json({ errore: 'Dati di assegnazione non validi' });
    }
    return next(err);
  }
});

// Modifica assegnazione (solo referente)
router.put('/:id', richiediReferente, async (req, res, next) => {
  try {
    const id = analizzaIdPositivo(req.params.id);
    if (!id) {
      return res.status(400).json({ errore: 'ID assegnazione non valido' });
    }

    const esito = await eseguiInTransazione(async (client) => {
      const esistente = await caricaAssegnazioneCompleta(id, client, { blocca: true });
      if (!esistente) {
        return { status: 404, body: { errore: 'Assegnazione non trovata' } };
      }

      const corsoId =
        req.body.corso_id !== undefined
          ? analizzaIdPositivo(req.body.corso_id)
          : esistente.corso_id;
      const dipendenteId =
        req.body.dipendente_id !== undefined
          ? analizzaIdPositivo(req.body.dipendente_id)
          : esistente.dipendente_id;
      const dataAssegnazione =
        req.body.data_assegnazione !== undefined
          ? String(req.body.data_assegnazione).trim()
          : esistente.data_assegnazione;
      const dataScadenza =
        req.body.data_scadenza !== undefined
          ? String(req.body.data_scadenza).trim()
          : esistente.data_scadenza;
      const stato =
        req.body.stato !== undefined ? String(req.body.stato).trim() : esistente.stato;

      let dataCompletamento = esistente.data_completamento;
      if (req.body.data_completamento !== undefined) {
        dataCompletamento =
          req.body.data_completamento === null || req.body.data_completamento === ''
            ? null
            : String(req.body.data_completamento).trim();
      }

      if (!corsoId) {
        return { status: 400, body: { errore: 'ID corso non valido' } };
      }
      if (!dipendenteId) {
        return { status: 400, body: { errore: 'ID dipendente non valido' } };
      }
      if (!dataValida(dataAssegnazione)) {
        return {
          status: 400,
          body: { errore: 'Data di assegnazione non valida (formato YYYY-MM-DD)' },
        };
      }
      if (!dataValida(dataScadenza)) {
        return {
          status: 400,
          body: { errore: 'Data di scadenza non valida (formato YYYY-MM-DD)' },
        };
      }
      if (dataScadenza < dataAssegnazione) {
        return {
          status: 400,
          body: {
            errore: 'La data di scadenza non può essere precedente alla data di assegnazione',
          },
        };
      }
      if (!STATI_VALIDI.includes(stato)) {
        return { status: 400, body: { errore: 'Stato assegnazione non valido' } };
      }

      if (corsoId !== esistente.corso_id) {
        const corsoRisultato = await client.query('SELECT id, attivo FROM corsi WHERE id = $1', [
          corsoId,
        ]);
        if (corsoRisultato.rows.length === 0) {
          return { status: 404, body: { errore: 'Corso selezionato non trovato' } };
        }
        if (!corsoRisultato.rows[0].attivo) {
          return { status: 400, body: { errore: 'Impossibile assegnare un corso non attivo' } };
        }
      }

      if (dipendenteId !== esistente.dipendente_id) {
        const utenteRisultato = await client.query('SELECT id, ruolo FROM utenti WHERE id = $1', [
          dipendenteId,
        ]);
        if (utenteRisultato.rows.length === 0 || utenteRisultato.rows[0].ruolo !== 'dipendente') {
          return { status: 400, body: { errore: 'Dipendente non trovato o ruolo non valido' } };
        }
      }

      if (stato === 'Completato') {
        if (!dataCompletamento) {
          dataCompletamento = dataOggiLocale();
        }
        if (!dataValida(dataCompletamento)) {
          return {
            status: 400,
            body: { errore: 'Data di completamento non valida (formato YYYY-MM-DD)' },
          };
        }
        if (dataCompletamento < dataAssegnazione) {
          return {
            status: 400,
            body: {
              errore: 'La data di completamento non può essere precedente alla data di assegnazione',
            },
          };
        }
      } else {
        dataCompletamento = null;
      }

      await client.query(
        `UPDATE assegnazioni_corsi
         SET corso_id = $1,
             dipendente_id = $2,
             data_assegnazione = $3,
             data_scadenza = $4,
             stato = $5,
             data_completamento = $6
         WHERE id = $7`,
        [corsoId, dipendenteId, dataAssegnazione, dataScadenza, stato, dataCompletamento, id]
      );

      const aggiornata = await caricaAssegnazioneCompleta(id, client);
      if (!aggiornata) {
        return { status: 404, body: { errore: 'Assegnazione non trovata' } };
      }
      return { status: 200, body: aggiornata };
    });

    return res.status(esito.status).json(esito.body);
  } catch (err) {
    if (err.code === '23514') {
      return res.status(400).json({ errore: 'Dati di assegnazione non validi' });
    }
    return next(err);
  }
});

// Annullamento assegnazione (solo referente)
router.put('/:id/annulla', richiediReferente, async (req, res, next) => {
  try {
    const id = analizzaIdPositivo(req.params.id);
    if (!id) {
      return res.status(400).json({ errore: 'ID assegnazione non valido' });
    }

    const esito = await eseguiInTransazione(async (client) => {
      const esistente = await caricaAssegnazioneCompleta(id, client, { blocca: true });
      if (!esistente) {
        return { status: 404, body: { errore: 'Assegnazione non trovata' } };
      }
      if (esistente.stato === 'Completato') {
        return {
          status: 400,
          body: { errore: 'Non è possibile annullare una assegnazione già completata' },
        };
      }

      await client.query(
        `UPDATE assegnazioni_corsi
         SET stato = 'Annullato', data_completamento = NULL
         WHERE id = $1`,
        [id]
      );

      const aggiornata = await caricaAssegnazioneCompleta(id, client);
      if (!aggiornata) {
        return { status: 404, body: { errore: 'Assegnazione non trovata' } };
      }
      return { status: 200, body: aggiornata };
    });

    return res.status(esito.status).json(esito.body);
  } catch (err) {
    return next(err);
  }
});

// Completamento assegnazione (solo il dipendente assegnatario)
router.put('/:id/completa', async (req, res, next) => {
  try {
    await aggiornaAssegnazioniScadute();

    const id = analizzaIdPositivo(req.params.id);
    if (!id) {
      return res.status(400).json({ errore: 'ID assegnazione non valido' });
    }

    const esito = await eseguiInTransazione(async (client) => {
      const esistente = await caricaAssegnazioneCompleta(id, client, { blocca: true });
      if (!esistente) {
        return { status: 404, body: { errore: 'Assegnazione non trovata' } };
      }

      if (req.utente.ruolo !== 'dipendente' || esistente.dipendente_id !== req.utente.id) {
        return {
          status: 403,
          body: { errore: 'Puoi segnare come completati solo i corsi assegnati a te' },
        };
      }

      if (esistente.stato === 'Annullato') {
        return {
          status: 400,
          body: { errore: 'Non è possibile completare una assegnazione annullata' },
        };
      }
      if (esistente.stato === 'Completato') {
        return {
          status: 400,
          body: { errore: 'Questa assegnazione risulta già completata' },
        };
      }

      const oggi = dataOggiLocale();
      if (oggi < esistente.data_assegnazione) {
        return {
          status: 400,
          body: {
            errore: 'La data di completamento non può essere precedente alla data di assegnazione',
          },
        };
      }

      await client.query(
        `UPDATE assegnazioni_corsi
         SET stato = 'Completato', data_completamento = CURRENT_DATE
         WHERE id = $1`,
        [id]
      );

      const aggiornata = await caricaAssegnazioneCompleta(id, client);
      if (!aggiornata) {
        return { status: 404, body: { errore: 'Assegnazione non trovata' } };
      }
      return { status: 200, body: aggiornata };
    });

    return res.status(esito.status).json(esito.body);
  } catch (err) {
    if (err.code === '23514') {
      return res.status(400).json({
        errore: 'La data di completamento non può essere precedente alla data di assegnazione',
      });
    }
    return next(err);
  }
});

// Eliminazione assegnazione (solo referente)
router.delete('/:id', richiediReferente, async (req, res, next) => {
  try {
    const id = analizzaIdPositivo(req.params.id);
    if (!id) {
      return res.status(400).json({ errore: 'ID assegnazione non valido' });
    }

    const risultato = await pool.query(
      'DELETE FROM assegnazioni_corsi WHERE id = $1 RETURNING id',
      [id]
    );
    if (risultato.rows.length === 0) {
      return res.status(404).json({ errore: 'Assegnazione non trovata' });
    }

    return res.status(200).json({ messaggio: 'Assegnazione eliminata con successo' });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
