-- Schema del database per la gestione dei percorsi formativi interni (Academy aziendale)

CREATE TABLE utenti (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nome VARCHAR(100) NOT NULL CHECK (char_length(trim(nome)) > 0),
    cognome VARCHAR(100) NOT NULL CHECK (char_length(trim(cognome)) > 0),
    email VARCHAR(255) NOT NULL UNIQUE CHECK (char_length(trim(email)) > 0),
    password_hash TEXT NOT NULL CHECK (char_length(password_hash) > 0),
    ruolo VARCHAR(20) NOT NULL CHECK (ruolo IN ('dipendente', 'referente'))
);

CREATE TABLE corsi (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    titolo VARCHAR(200) NOT NULL CHECK (char_length(trim(titolo)) > 0),
    descrizione TEXT NOT NULL DEFAULT '',
    categoria VARCHAR(100) NOT NULL CHECK (char_length(trim(categoria)) > 0),
    durata_ore NUMERIC(5,2) NOT NULL CHECK (durata_ore > 0),
    obbligatorio BOOLEAN NOT NULL DEFAULT FALSE,
    attivo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE assegnazioni_corsi (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    corso_id INTEGER NOT NULL REFERENCES corsi(id) ON DELETE RESTRICT,
    dipendente_id INTEGER NOT NULL REFERENCES utenti(id) ON DELETE RESTRICT,
    data_assegnazione DATE NOT NULL DEFAULT CURRENT_DATE,
    data_scadenza DATE NOT NULL,
    stato VARCHAR(20) NOT NULL DEFAULT 'Assegnato' CHECK (stato IN ('Assegnato', 'Completato', 'Scaduto', 'Annullato')),
    data_completamento DATE NULL,
    CONSTRAINT chk_scadenza_valida CHECK (data_scadenza >= data_assegnazione),
    CONSTRAINT chk_completamento_valido CHECK (data_completamento IS NULL OR data_completamento >= data_assegnazione)
);
