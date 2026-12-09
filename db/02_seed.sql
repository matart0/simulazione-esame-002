-- Dati iniziali realistici per testare tutti i casi d'uso
-- Password comune per tutti gli utenti di test: Password123!

INSERT INTO utenti (nome, cognome, email, password_hash, ruolo) VALUES
('Giulia', 'Bianchi', 'referente@academy.it', '$2a$10$dQ4z19Rs0JRDD2agvoo3quzeezw2oUA9nsvkD.GJ8n3fIM5qcD6qK', 'referente'),
('Mario', 'Rossi', 'mario.rossi@academy.it', '$2a$10$dQ4z19Rs0JRDD2agvoo3quzeezw2oUA9nsvkD.GJ8n3fIM5qcD6qK', 'dipendente'),
('Laura', 'Verdi', 'laura.verdi@academy.it', '$2a$10$dQ4z19Rs0JRDD2agvoo3quzeezw2oUA9nsvkD.GJ8n3fIM5qcD6qK', 'dipendente'),
('Luca', 'Neri', 'luca.neri@academy.it', '$2a$10$dQ4z19Rs0JRDD2agvoo3quzeezw2oUA9nsvkD.GJ8n3fIM5qcD6qK', 'dipendente');

INSERT INTO corsi (titolo, descrizione, categoria, durata_ore, obbligatorio, attivo) VALUES
('Sicurezza sul lavoro', 'Normativa generale, prevenzione rischi e procedure di emergenza in sede.', 'Sicurezza', 4.00, TRUE, TRUE),
('Privacy e GDPR in azienda', 'Principi del trattamento dei dati personali e gestione sicura delle informazioni.', 'Compliance', 2.50, TRUE, TRUE),
('Sviluppo API REST con Node.js', 'Progettazione e sviluppo di endpoint RESTful con Express e PostgreSQL.', 'Tecnologia', 8.00, FALSE, TRUE),
('Comunicazione efficace in team', 'Tecniche pratiche per migliorare la collaborazione e il feedback quotidiano.', 'Soft skills', 3.00, FALSE, TRUE),
('React e interfacce moderne', 'Componenti riutilizzabili, routing e gestione dello stato lato client.', 'Tecnologia', 6.50, FALSE, TRUE),
('Introduzione a Git', 'Flussi di lavoro con branch, commit e pull request per progetti di gruppo.', 'Tecnologia', 2.00, FALSE, TRUE),
('Sicurezza informatica base (vecchia edizione)', 'Corso superato sostituito dai nuovi moduli annuali sulla sicurezza.', 'Sicurezza', 2.00, FALSE, FALSE);

INSERT INTO assegnazioni_corsi (corso_id, dipendente_id, data_assegnazione, data_scadenza, stato, data_completamento) VALUES
(1, 2, '2026-10-05', '2026-10-30', 'Completato', '2026-10-22'),
(2, 2, '2026-11-03', '2026-11-25', 'Completato', '2026-11-20'),
(3, 2, '2026-11-10', '2026-11-30', 'Scaduto', NULL),
(4, 2, '2026-12-01', '2026-12-20', 'Assegnato', NULL),
(1, 3, '2026-10-08', '2026-10-28', 'Completato', '2026-10-24'),
(5, 3, '2026-11-05', '2026-11-28', 'Annullato', NULL),
(2, 3, '2026-12-02', '2026-12-22', 'Assegnato', NULL),
(4, 3, '2026-12-01', '2026-12-15', 'Completato', '2026-12-05'),
(1, 4, '2026-10-12', '2026-11-02', 'Scaduto', NULL),
(3, 4, '2026-11-12', '2026-12-04', 'Completato', '2026-12-01'),
(2, 4, '2026-11-15', '2026-12-05', 'Annullato', NULL),
(5, 4, '2026-12-03', '2026-12-28', 'Assegnato', NULL);
