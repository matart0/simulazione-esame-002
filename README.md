# Academy aziendale — Gestione dei percorsi formativi interni

Applicazione web full stack per la gestione dei percorsi formativi aziendali, con separazione tra frontend CSR e backend REST, autenticazione JWT, autorizzazione per ruolo (`dipendente` e `referente`), validazioni lato server e vincoli su database relazionale PostgreSQL.

## Stack tecnologico

- **Frontend (`web/`)**: React 18, Vite, React Router, Mantine 7
- **Backend (`api/`)**: Node.js, Express, `pg`, `bcryptjs`, `jsonwebtoken`, `swagger-ui-express`
- **Database (`db/`)**: PostgreSQL 16 + pgAdmin in container Docker (`compose.yaml`)

## Struttura del progetto

- `api/` — server Express, rotte REST, middleware JWT e specifica Swagger
- `web/` — applicazione web frontend in React e Mantine
- `db/` — script SQL di schema (`01_schema.sql`) e dati iniziali (`02_seed.sql`)
- `docs/` — traccia della prova e linee guida di sviluppo
- `secrets/` — password locali per Docker secrets in sviluppo (ignorata da Git)
- `render.yaml` — Blueprint opzionale per il deploy su Render (servizio unico + PostgreSQL)

## Configurazione iniziale (file non tracciati da Git)

Prima del primo avvio in locale su una nuova macchina, crea i file seguenti nella root del progetto:

1. `secrets/db_password.txt` (senza spazi o righe vuote extra):
   ```text
   academy_db_pass
   ```
2. `secrets/pgadmin_password.txt`:
   ```text
   academy_pgadmin_pass
   ```
3. `api/.env` (copiando `api/.env.example`, es. `cp api/.env.example api/.env` o `Copy-Item api\.env.example api\.env`) e impostando una `JWT_SECRET` di almeno 32 caratteri (sempre obbligatoria):
   ```env
   PORT=3000
   JWT_SECRET=chiave_segreta_academy_locale_2026
   ```

> In deploy (es. su Render tramite `render.yaml`), non si usano Docker Secrets né `api/.env`: le credenziali passano dalle variabili d'ambiente (`DATABASE_URL` e `JWT_SECRET`), Express serve anche il frontend compilato in `web/dist` e il database vuoto viene inizializzato automaticamente all'avvio.

## Avvio dell'applicazione

### 1. Database PostgreSQL e pgAdmin (Docker)

Dalla root del progetto:

```bash
docker compose up -d
```

Al primo avvio PostgreSQL esegue automaticamente `db/01_schema.sql` e `db/02_seed.sql`.
Per ripristinare il database ai dati iniziali di seed:

```bash
docker compose down -v
docker compose up -d
```

### 2. Backend API (`api/`)

```bash
cd api
npm install
npm run dev
```

*(Su Windows PowerShell, se l'esecuzione degli script `.ps1` è disabilitata, usa `npm.cmd install` e `npm.cmd run dev`.)*

### 3. Frontend web (`web/`)

In un secondo terminale:

```bash
cd web
npm install
npm run dev
```

## Indirizzi utili

- **Applicazione web**: http://localhost:5173
- **API REST**: http://localhost:3000
- **Documentazione e test API (Swagger UI)**: http://localhost:3000/api/docs
- **pgAdmin**: http://localhost:5050
  - Login pgAdmin: `admin@academy.it` / password in `secrets/pgadmin_password.txt`
  - Parametri per registrare il server DB in pgAdmin: Host `db`, Port `5432`, Maintenance database `academy`, Username `academy_user`, Password in `secrets/db_password.txt`

## Credenziali di test

La password iniziale per tutti gli utenti di prova è **`Password123!`**.

| Ruolo | Nome | Email | Password |
| --- | --- | --- | --- |
| Referente academy | Giulia Bianchi | `referente@academy.it` | `Password123!` |
| Dipendente | Mario Rossi | `mario.rossi@academy.it` | `Password123!` |
| Dipendente | Laura Verdi | `laura.verdi@academy.it` | `Password123!` |
| Dipendente | Luca Neri | `luca.neri@academy.it` | `Password123!` |

## Funzionalità principali

- **Autenticazione e ruoli**: login e registrazione con password hashata tramite `bcryptjs` (sale a 10 round) e token JWT (`Authorization: Bearer`).
- **Area dipendente**:
  - dashboard riepilogativa con corsi da completare e scaduti
  - elenco dei propri corsi assegnati con filtri per stato, categoria e scadenza
  - dettaglio del corso con descrizione completa e pulsante per segnare il completamento
- **Area referente academy**:
  - gestione completa del catalogo corsi (creazione, modifica, disattivazione, eliminazione bloccata se presenti assegnazioni)
  - gestione assegnazioni ai dipendenti (con proposta dei soli corsi attivi), modifica e annullamento
  - riepilogo e statistiche aggregate per mese e categoria con filtri per mese, periodo, categoria e dipendente
