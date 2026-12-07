const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../db');
const {
  JWT_SECRET,
  richiediAutenticazione,
  richiediReferente,
} = require('../middleware/autenticazione');

const router = express.Router();

const RUOLI_VALIDI = ['dipendente', 'referente'];

function generaToken(utente) {
  return jwt.sign(
    {
      id: utente.id,
      email: utente.email,
      ruolo: utente.ruolo,
      nome: utente.nome,
      cognome: utente.cognome,
    },
    JWT_SECRET,
    { expiresIn: '8h' }
  );
}

// Registrazione nuovo utente
router.post('/register', async (req, res, next) => {
  try {
    const nome = typeof req.body.nome === 'string' ? req.body.nome.trim() : '';
    const cognome = typeof req.body.cognome === 'string' ? req.body.cognome.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const ruolo = req.body.ruolo ? String(req.body.ruolo).trim().toLowerCase() : 'dipendente';

    if (!nome) {
      return res.status(400).json({ errore: 'Il nome è obbligatorio' });
    }
    if (!cognome) {
      return res.status(400).json({ errore: 'Il cognome è obbligatorio' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ errore: 'Inserire un indirizzo email valido' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ errore: 'La password è obbligatoria e deve avere almeno 6 caratteri' });
    }
    if (!RUOLI_VALIDI.includes(ruolo)) {
      return res.status(400).json({ errore: 'Ruolo non valido. Valori ammessi: dipendente, referente' });
    }

    const esistente = await pool.query(
      'SELECT id FROM utenti WHERE LOWER(email) = LOWER($1)',
      [email]
    );
    if (esistente.rows.length > 0) {
      return res.status(409).json({ errore: 'Esiste già un utente registrato con questa email' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const risultato = await pool.query(
      `INSERT INTO utenti (nome, cognome, email, password_hash, ruolo)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, nome, cognome, email, ruolo`,
      [nome, cognome, email, passwordHash, ruolo]
    );

    const utente = risultato.rows[0];
    const token = generaToken(utente);
    return res.status(201).json({ token, utente });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ errore: 'Esiste già un utente registrato con questa email' });
    }
    return next(err);
  }
});

// Login utente esistente
router.post('/login', async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ errore: 'Email e password sono obbligatorie' });
    }

    const risultato = await pool.query(
      'SELECT id, nome, cognome, email, password_hash, ruolo FROM utenti WHERE LOWER(email) = LOWER($1)',
      [email]
    );

    if (risultato.rows.length === 0) {
      return res.status(401).json({ errore: 'Email o password non validi' });
    }

    const riga = risultato.rows[0];
    const passwordValida = await bcrypt.compare(password, riga.password_hash);
    if (!passwordValida) {
      return res.status(401).json({ errore: 'Email o password non validi' });
    }

    const utente = {
      id: riga.id,
      nome: riga.nome,
      cognome: riga.cognome,
      email: riga.email,
      ruolo: riga.ruolo,
    };
    const token = generaToken(utente);
    return res.status(200).json({ token, utente });
  } catch (err) {
    return next(err);
  }
});

// Restituisce il profilo aggiornato dell'utente autenticato
router.get('/me', richiediAutenticazione, async (req, res, next) => {
  try {
    const risultato = await pool.query(
      'SELECT id, nome, cognome, email, ruolo FROM utenti WHERE id = $1',
      [req.utente.id]
    );

    if (risultato.rows.length === 0) {
      return res.status(404).json({ errore: 'Utente non trovato' });
    }

    return res.status(200).json(risultato.rows[0]);
  } catch (err) {
    return next(err);
  }
});

// Elenco dipendenti (solo per referenti Academy)
router.get('/dipendenti', richiediAutenticazione, richiediReferente, async (req, res, next) => {
  try {
    const risultato = await pool.query(
      `SELECT id, nome, cognome, email, ruolo
       FROM utenti
       WHERE ruolo = 'dipendente'
       ORDER BY cognome ASC, nome ASC`
    );
    return res.status(200).json(risultato.rows);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
