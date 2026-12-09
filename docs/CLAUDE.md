# CLAUDE.md

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.

---

## Regole specifiche del progetto — Academy Aziendale

- **Contesto e approccio**: progetto conclusivo di corso Web Dev da completare in 7 ore. Codice lineare e leggibile, zero sovrastrutture o pattern non richiesti (niente repository/DTO superflui, niente cron job).
- **Lingua del codice**: scrivere tutto in **italiano** (nomi di tabelle, colonne DB, endpoint API, file, componenti React, variabili, funzioni e commenti). Restano in inglese solo le keyword e le API dei linguaggi/framework.
- **Maiuscole nei testi (interfaccia e dati)**: usare sempre il sentence case italiano (iniziale maiuscola solo sulla prima parola di una frase/espressione e su nomi propri o sigle; evitare Title Case all'inglese e `tt="uppercase"` sui testi UI).
- **Stack tecnologico**:
  - **Frontend (`web/`)**: React + Vite + React Router + Mantine (JavaScript, no Bootstrap/Tailwind).
  - **Backend (`api/`)**: Node.js + Express + driver `pg`.
  - **Database (`db/`)**: PostgreSQL + pgAdmin in container Docker (`compose.yaml`, solo per DB e pgAdmin; `api/` e `web/` girano in locale in sviluppo) usando Docker secrets nella cartella `secrets/` (`db_password.txt`, `pgadmin_password.txt`).
  - **Test API**: Swagger UI o collection Postman/Insomnia.
- **Struttura delle cartelle**:
  - `api/` — server e API REST
  - `web/` — applicazione web frontend (CSR)
  - `db/` — script SQL (schema, vincoli, seed)
  - `docs/` — documentazione del progetto
- **Modello dati e convenzioni**:
  - 3 tabelle: `utenti`, `corsi`, `assegnazioni_corsi` (nessuna entità separata per le categorie: `categoria` è un campo testuale su `corsi`).
  - Ruoli utente: `dipendente` e `referente`.
  - Stati assegnazione: `Assegnato`, `Completato`, `Scaduto`, `Annullato`. Lo stato `Scaduto` viene gestito a lettura/controllo quando `stato = 'Assegnato'` e `data_scadenza < CURRENT_DATE` (senza cron job).
  - **Validazioni**: applicate sia come **vincoli PostgreSQL** (`NOT NULL`, `UNIQUE`, `CHECK`, `FOREIGN KEY ... ON DELETE RESTRICT` su `corso_id`) sia nei **file JS lato server** (per restituire errori HTTP chiari in italiano), più validazione base nei form Mantine.
  - **Statistiche**: solo in forma tabellare (grafici opzionali solo se avanza tempo).
  - **Deploy**: opzionale, da valutare solo come bonus finale se avanza tempo.
