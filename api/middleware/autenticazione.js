const jwt = require('jsonwebtoken');

function ottieniJwtSecret() {
  const segreto = (process.env.JWT_SECRET || '').trim();
  if (!segreto) {
    throw new Error("Variabile d'ambiente JWT_SECRET obbligatoria non configurata");
  }
  if (segreto.length < 32) {
    throw new Error('JWT_SECRET deve contenere almeno 32 caratteri');
  }
  return segreto;
}

const JWT_SECRET = ottieniJwtSecret();

// Verifica il token JWT nell'header Authorization e popola req.utente
function richiediAutenticazione(req, res, next) {
  const intestazione = req.headers.authorization || '';
  const [schema, token] = intestazione.split(' ');

  if (schema !== 'Bearer' || !token) {
    return res.status(401).json({ errore: 'Autenticazione richiesta' });
  }

  try {
    const datiToken = jwt.verify(token, JWT_SECRET);
    req.utente = {
      id: datiToken.id,
      email: datiToken.email,
      ruolo: datiToken.ruolo,
      nome: datiToken.nome,
      cognome: datiToken.cognome,
    };
    return next();
  } catch (err) {
    return res.status(401).json({ errore: 'Token non valido o scaduto' });
  }
}

// Consente l'accesso solo agli utenti con ruolo referente
function richiediReferente(req, res, next) {
  if (!req.utente || req.utente.ruolo !== 'referente') {
    return res.status(403).json({ errore: 'Operazione consentita solo ai referenti Academy' });
  }
  return next();
}

module.exports = {
  JWT_SECRET,
  richiediAutenticazione,
  richiediReferente,
};
