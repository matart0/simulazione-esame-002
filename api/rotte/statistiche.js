const express = require('express');
const { pool } = require('../db');
const {
  richiediAutenticazione,
  richiediReferente,
} = require('../middleware/autenticazione');

const router = express.Router();

router.use(richiediAutenticazione, richiediReferente);

const REGEX_MESE = /^\d{4}-(0[1-9]|1[0-2])$/;

// Riepilogo mensile per categoria (numero assegnazioni, completamenti e percentuale)
router.get('/academy', async (req, res, next) => {
  try {
    await pool.query(
      `UPDATE assegnazioni_corsi
       SET stato = 'Scaduto'
       WHERE stato = 'Assegnato' AND data_scadenza < CURRENT_DATE`
    );

    const condizioni = [];
    const parametri = [];

    if (req.query.mese !== undefined && String(req.query.mese).trim() !== '') {
      const mese = String(req.query.mese).trim();
      if (!REGEX_MESE.test(mese)) {
        return res.status(400).json({ errore: 'Il filtro mese deve avere formato YYYY-MM' });
      }
      parametri.push(mese);
      condizioni.push(`TO_CHAR(a.data_assegnazione, 'YYYY-MM') = $${parametri.length}`);
    }

    if (req.query.daMese !== undefined && String(req.query.daMese).trim() !== '') {
      const daMese = String(req.query.daMese).trim();
      if (!REGEX_MESE.test(daMese)) {
        return res.status(400).json({ errore: 'Il filtro daMese deve avere formato YYYY-MM' });
      }
      parametri.push(daMese);
      condizioni.push(`TO_CHAR(a.data_assegnazione, 'YYYY-MM') >= $${parametri.length}`);
    }

    if (req.query.aMese !== undefined && String(req.query.aMese).trim() !== '') {
      const aMese = String(req.query.aMese).trim();
      if (!REGEX_MESE.test(aMese)) {
        return res.status(400).json({ errore: 'Il filtro aMese deve avere formato YYYY-MM' });
      }
      parametri.push(aMese);
      condizioni.push(`TO_CHAR(a.data_assegnazione, 'YYYY-MM') <= $${parametri.length}`);
    }

    if (req.query.categoria !== undefined && String(req.query.categoria).trim() !== '') {
      parametri.push(String(req.query.categoria).trim());
      condizioni.push(`LOWER(c.categoria) = LOWER($${parametri.length})`);
    }

    const dipendenteParam = req.query.dipendenteId ?? req.query.dipendente_id;
    if (dipendenteParam !== undefined && String(dipendenteParam).trim() !== '') {
      const dipendenteId = Number(dipendenteParam);
      if (!Number.isInteger(dipendenteId) || dipendenteId <= 0) {
        return res.status(400).json({ errore: 'ID dipendente non valido' });
      }
      parametri.push(dipendenteId);
      condizioni.push(`a.dipendente_id = $${parametri.length}`);
    }

    const clausolaWhere = condizioni.length > 0 ? `WHERE ${condizioni.join(' AND ')}` : '';
    const risultato = await pool.query(
      `SELECT
         TO_CHAR(a.data_assegnazione, 'YYYY-MM') AS mese,
         c.categoria,
         COUNT(*)::int AS "numeroAssegnazioni",
         COUNT(*) FILTER (WHERE a.stato = 'Completato')::int AS "numeroCompletamenti",
         ROUND((COUNT(*) FILTER (WHERE a.stato = 'Completato') * 100.0) / COUNT(*), 2)::float AS "percentualeCompletamento"
       FROM assegnazioni_corsi a
       JOIN corsi c ON c.id = a.corso_id
       ${clausolaWhere}
       GROUP BY TO_CHAR(a.data_assegnazione, 'YYYY-MM'), c.categoria
       ORDER BY mese DESC, c.categoria ASC`,
      parametri
    );

    return res.status(200).json(risultato.rows);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
