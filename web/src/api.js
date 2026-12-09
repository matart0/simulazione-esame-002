const CHIAVE_TOKEN = 'academy_token';

export function leggiToken() {
  return localStorage.getItem(CHIAVE_TOKEN);
}

export function salvaToken(token) {
  localStorage.setItem(CHIAVE_TOKEN, token);
}

export function rimuoviToken() {
  localStorage.removeItem(CHIAVE_TOKEN);
}

// Esegue una richiesta HTTP verso il backend /api allegando automaticamente il token JWT
export async function richiestaApi(percorso, opzioni = {}) {
  const token = leggiToken();
  const intestazioni = {
    ...(opzioni.headers || {}),
  };

  if (opzioni.body !== undefined && !intestazioni['Content-Type']) {
    intestazioni['Content-Type'] = 'application/json';
  }
  if (token) {
    intestazioni.Authorization = `Bearer ${token}`;
  }

  const risposta = await fetch(`/api${percorso}`, {
    ...opzioni,
    headers: intestazioni,
  });

  const testo = await risposta.text();
  let dati = null;
  if (testo) {
    try {
      dati = JSON.parse(testo);
    } catch {
      dati = { errore: testo };
    }
  }

  if (!risposta.ok) {
    const errore = new Error(dati?.errore || 'Errore nella richiesta al server');
    errore.status = risposta.status;
    throw errore;
  }

  return dati;
}
