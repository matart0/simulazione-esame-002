import { createContext, useContext, useEffect, useState } from 'react';
import { leggiToken, richiestaApi, rimuoviToken, salvaToken } from './api';

const ContestoAuth = createContext(null);

export function AuthProvider({ children }) {
  const [utente, setUtente] = useState(null);
  const [caricamento, setCaricamento] = useState(true);

  useEffect(() => {
    async function verificaSessione() {
      const token = leggiToken();
      if (!token) {
        setCaricamento(false);
        return;
      }

      try {
        const profilo = await richiestaApi('/utenti/me');
        setUtente(profilo);
      } catch {
        rimuoviToken();
        setUtente(null);
      } finally {
        setCaricamento(false);
      }
    }

    verificaSessione();
  }, []);

  async function accedi(email, password) {
    const dati = await richiestaApi('/utenti/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    salvaToken(dati.token);
    setUtente(dati.utente);
    return dati.utente;
  }

  async function registrati({ nome, cognome, email, password, ruolo }) {
    const dati = await richiestaApi('/utenti/register', {
      method: 'POST',
      body: JSON.stringify({ nome, cognome, email, password, ruolo }),
    });
    salvaToken(dati.token);
    setUtente(dati.utente);
    return dati.utente;
  }

  function esci() {
    rimuoviToken();
    setUtente(null);
  }

  return (
    <ContestoAuth.Provider value={{ utente, caricamento, accedi, registrati, esci }}>
      {children}
    </ContestoAuth.Provider>
  );
}

export function usaAuth() {
  const contesto = useContext(ContestoAuth);
  if (!contesto) {
    throw new Error('usaAuth deve essere usato dentro AuthProvider');
  }
  return contesto;
}
