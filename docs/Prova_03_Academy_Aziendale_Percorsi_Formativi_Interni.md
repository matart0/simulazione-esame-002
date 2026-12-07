## Academy aziendale: gestione di percorsi formativi interni

## Obiettivo della prova

La prova è finalizzata a valutare la capacità dell'esaminando di progettare e sviluppare una applicazione web full stack funzionante, con autenticazione, gestione di dati relazionali, interazione tra frontend e backend tramite API e persistenza su database. L'applicazione deve essere valutabile principalmente per il comportamento osservabile dall'utente tramite il frontend: le pagine devono consentire di svolgere i casi d'uso richiesti, rispettando le regole funzionali, le validazioni e le autorizzazioni previste.

## Principio generale sulle specifiche

Le specifiche funzionali sono vincolanti: l'applicazione deve consentire agli utenti di svolgere correttamente le operazioni richieste. Le indicazioni tecniche, il modello dei dati suggerito e gli esempi di endpoint API rappresentano una possibile soluzione implementativa. Il candidato può adottare scelte diverse, purché il risultato sia funzionalmente equivalente, coerente, testabile e adeguato ai requisiti della prova.

## Requisiti generali

L'applicazione deve prevedere:

- separazione tra frontend e backend;

- frontend web realizzato con tecnologia client-side rendering (CSR);

- backend applicativo che espone API consumate dal frontend;

- database relazionale per la persistenza dei dati;

- autenticazione degli utenti;

- autorizzazione basata sui ruoli e sui dati di competenza dell'utente;

- validazione lato server dei dati ricevuti;

- un set iniziale di dati realistici, sufficiente per testare tutti i casi d'uso previsti;

- uno strumento per il test delle API, come Swagger, Postman, Insomnia o equivalente;

- codice organizzato, leggibile e coerente con le buone pratiche del framework scelto.

Non è obbligatorio utilizzare uno specifico linguaggio, framework o database relazionale.

## Descrizione del caso d'uso

Un'azienda vuole dotarsi di una piattaforma interna per gestire i percorsi formativi dei dipendenti, per supportare il progetto dell’Academy aziendale. I referenti Academy devono poter creare corsi interni, organizzarli per categoria e assegnarli ai dipendenti. I dipendenti devono poter consultare i corsi assegnati, vedere le scadenze e segnare un corso come completato quando hanno concluso l'attività prevista.


## Utenti e ruoli

Il sistema prevede i seguenti ruoli applicativi.

Il sistema deve inoltre consentire ai referenti Academy di consultare lo stato di avanzamento della formazione interna, con dati aggregati per mese e categoria.

## Dipendente

Può:

- accedere all'applicazione

- visualizzare i corsi assegnati a sé

- filtrare i propri corsi per stato e categoria

- visualizzare il dettaglio di un corso assegnato

- segnare un corso assegnato come completato

- visualizzare le proprie scadenze formative

## Referente Academy

Può:

- accedere all'applicazione

- gestire il catalogo dei corsi

- visualizzare l'elenco dei dipendenti

- assegnare corsi ai dipendenti

- visualizzare tutte le assegnazioni

- filtrare le assegnazioni per stato, categoria e dipendente

- modificare o annullare una assegnazione

- visualizzare statistiche e riepiloghi sui completamenti

Per ciascun ruolo devono essere rispettate le operazioni consentite e le limitazioni indicate nella descrizione del caso d'uso e nelle regole di sicurezza.

## Requisiti dell'interfaccia utente

L'interfaccia utente deve essere chiara, coerente nello stile e facilmente navigabile.

Le pagine principali devono essere accessibili da un menu o da una navigazione equivalente. Dopo il login, l'utente deve visualizzare solo le funzionalità compatibili con il proprio ruolo.

L'applicazione deve gestire in modo comprensibile:

- messaggi di errore;

- messaggi di conferma;

- validazioni dei form;

- stati delle entità;

- eventuali operazioni non consentite all'utente corrente.

## Pagine e funzionalità da sviluppare

L'applicazione deve prevedere almeno le seguenti pagine o sezioni funzionalmente equivalenti.


## Home / Login

La pagina iniziale deve consentire agli utenti di autenticarsi.

In caso di credenziali errate, l'applicazione deve mostrare un messaggio di errore comprensibile.

## Dashboard

Dopo il login, l'utente deve accedere a una dashboard coerente con il proprio ruolo.

La dashboard deve consentire l'accesso alle funzionalità principali disponibili per l'utente autenticato.

## Area dipendente

L'area dipendente deve consentire di:

- visualizzare l'elenco dei corsi assegnati al dipendente

- filtrare i corsi per stato, categoria e scadenza

- visualizzare il dettaglio di un corso assegnato

- segnare un corso come completato

- visualizzare i corsi completati

- visualizzare i corsi non ancora completati o scaduti

Per ogni corso assegnato devono essere visibili almeno:

- titolo del corso

- categoria

- durata prevista

- data di assegnazione

- data di scadenza

- stato

- eventuale data di completamento

## Area referente Academy

L'area del referente Academy deve consentire di:

- visualizzare il catalogo dei corsi

- creare un nuovo corso

- modificare un corso

- disattivare o eliminare un corso, se consentito

- visualizzare l'elenco delle assegnazioni

- assegnare un corso a un dipendente

- modificare o annullare una assegnazione

- filtrare le assegnazioni per dipendente, corso, categoria e stato

## Gestione catalogo corsi

Il referente Academy deve poter gestire i corsi disponibili nell'Academy.

Per ogni corso devono essere visibili almeno:


- titolo

- descrizione

- categoria

- durata prevista in ore

- eventuale obbligatorietà

- stato del corso, attivo o non attivo

Un corso non attivo non deve essere proposto per nuove assegnazioni.

## Gestione assegnazioni

Il referente Academy deve poter assegnare corsi ai dipendenti.

Per ogni assegnazione devono essere visibili almeno:

- dipendente

- corso

- data di assegnazione

- data di scadenza

- stato

- eventuale data di completamento

## Riepilogo e statistiche

L'area del referente Academy deve includere una pagina di riepilogo che mostri dati aggregati sullo stato della formazione.

La pagina deve consentire almeno di visualizzare, per mese e categoria:

- numero di corsi assegnati

- numero di corsi completati

- percentuale di completamento

Devono essere previsti filtri almeno per:

- mese o periodo

- categoria

- dipendente, se applicabile

I dati possono essere presentati in forma tabellare e, opzionalmente, grafica.

Le funzionalità di ricerca, filtro, riepilogo o statistica indicate nel caso d'uso sono parte integrante della prova e devono essere accessibili dall'interfaccia utente, secondo le autorizzazioni previste.

## Requisiti funzionali obbligatori

Devono essere implementate almeno le seguenti regole funzionali.

- solo gli utenti autenticati possono accedere alle pagine riservate

- un dipendente può vedere solo i corsi assegnati a sé

- un referente Academy può vedere tutti i corsi e tutte le assegnazioni

- solo un referente Academy può creare, modificare o disattivare corsi

- solo un referente Academy può assegnare corsi ai dipendenti

- un dipendente può segnare come completati solo i corsi assegnati a sé

- un corso non può essere eliminato se ha assegnazioni collegate

- un corso non attivo non può essere usato per nuove assegnazioni

- le statistiche devono essere visibili solo ai referenti Academy

Le regole funzionali devono essere rispettate sia nell'interfaccia utente sia nel backend. Non è sufficiente nascondere un pulsante nel frontend: il backend deve impedire le operazioni non consentite.

## Stati dell'assegnazione

I possibili stati di una assegnazione sono:

- Assegnato

- Completato

- Scaduto

- Annullato

È possibile utilizzare nomi equivalenti, purché la logica funzionale sia chiara e coerente.

## Ricerca, filtri, riepiloghi e statistiche

L'applicazione deve consentire le ricerche e i filtri previsti dal caso d'uso.

Inoltre deve prevedere le funzionalità di riepilogo o statistica richieste dalla traccia. Tali funzionalità non devono essere considerate opzionali o esterne alla prova, ma parte del comportamento atteso dell'applicazione.

L'area del referente Academy deve includere una pagina di riepilogo che mostri dati aggregati sullo stato della formazione.

La pagina deve consentire almeno di visualizzare, per mese e categoria:

- numero di corsi assegnati

- numero di corsi completati

- percentuale di completamento

Devono essere previsti filtri almeno per:

- mese o periodo

- categoria

- dipendente, se applicabile

I dati possono essere presentati in forma tabellare e, opzionalmente, grafica.

## Validazioni

Devono essere applicate almeno le seguenti validazioni lato server.

- l'email dell'utente deve essere obbligatoria e univoca

- la password non può essere vuota

- un corso deve avere un titolo

- un corso deve avere una categoria

- la durata prevista di un corso deve essere maggiore di zero

- una assegnazione deve essere associata a un corso

- una assegnazione deve essere associata a un dipendente

- la data di scadenza non può essere precedente alla data di assegnazione

- la data di completamento, se presente, non può essere precedente alla data di assegnazione

- lo stato dell'assegnazione deve appartenere all'insieme degli stati previsti

Le validazioni possono essere replicate anche lato frontend per migliorare l'esperienza utente, ma la validazione lato server è obbligatoria.

## Sicurezza e autorizzazioni

Devono essere rispettate almeno le seguenti regole di sicurezza.

Le API e le pagine riservate devono essere protette tramite autenticazione.

Le operazioni disponibili devono dipendere dal ruolo dell'utente autenticato.

Il sistema deve impedire che un dipendente possa accedere alle assegnazioni di altri dipendenti.

Le funzionalità di gestione catalogo, assegnazione corsi, modifica assegnazioni e visualizzazione delle statistiche devono essere disponibili solo ai referenti Academy.

In particolare:

- le pagine riservate devono essere accessibili solo agli utenti autenticati;

- le API riservate devono richiedere autenticazione;

- le operazioni disponibili devono dipendere dal ruolo dell'utente;

- gli utenti non amministrativi devono poter accedere solo ai dati di propria competenza;

- eventuali API pubbliche devono essere esplicitamente indicate dalla traccia.

## API attese

Il backend deve esporre API che consentano al frontend di realizzare tutte le funzionalità richieste.

Gli endpoint indicati di seguito rappresentano una possibile struttura REST. Il candidato può usare nomi, percorsi o organizzazione diversa, purché le operazioni siano presenti, documentabili, testabili e rispettino le stesse regole funzionali e di sicurezza.

Per ogni endpoint che riceve dati dal client devono essere previste validazioni lato server.

## Registrazione e autenticazione

Le API di autenticazione devono consentire almeno:

- registrazione o creazione degli utenti previsti dalla traccia;

- login dell'utente;

- restituzione di un token, cookie di sessione o altro meccanismo equivalente di autenticazione;

- logout, se previsto dalla tecnologia adottata.

Esempio di possibile struttura:


```
POST /api/utenti/register
POST /api/utenti/login
```

## API con autenticazione

## Corsi Academy

Operazioni minime richieste:

- elenco dei corsi

- dettaglio di un corso

- creazione di un corso

- modifica di un corso

- eliminazione o disattivazione di un corso

## Esempio:

```
GET /api/corsi
GET /api/corsi/{id}
POST /api/corsi
PUT /api/corsi/{id}
DELETE /api/corsi/{id}
PUT /api/corsi/{id}/disattiva
```

La lista dei corsi deve supportare filtri almeno per:

- categoria

- stato attivo/non attivo

## Assegnazioni

Operazioni minime richieste:

- elenco delle assegnazioni, con filtri

- dettaglio di una assegnazione

- creazione di una assegnazione

- modifica di una assegnazione

- annullamento di una assegnazione

- completamento di una assegnazione

## Esempio:

```
GET /api/assegnazioni-corsi
GET /api/assegnazioni-corsi/{id}
POST /api/assegnazioni-corsi
PUT /api/assegnazioni-corsi/{id}
DELETE /api/assegnazioni-corsi/{id}
PUT /api/assegnazioni-corsi/{id}/completa
PUT /api/assegnazioni-corsi/{id}/annulla
```

La lista delle assegnazioni deve supportare filtri almeno per:

- stato

- categoria

- corso

- dipendente, solo per referenti Academy

## Statistiche

Operazioni minime richieste:

- riepilogo dei corsi assegnati e completati per mese e categoria

- calcolo della percentuale di completamento

## Esempio:

GET /api/statistiche/academy?mese=2026-05&categoria=Sicurezza

Risposta esemplificativa:

```
[
{
"mese": "2026-05",
"categoria": "Sicurezza",
"numeroAssegnazioni": 18,
"numeroCompletamenti": 12,
"percentualeCompletamento": 66.67
}
]
```

## API senza autenticazione

Nessuna API pubblica prevista.

## Modello dei dati suggerito

Per realizzare le funzionalità richieste si suggerisce il seguente modello dei dati.

## Utente

Campi suggeriti:

- UtenteID

- Nome

- Cognome

- Email

- Password

- Ruolo

## CorsoAcademy

Campi suggeriti:

- CorsoID

- Titolo

- Descrizione

- Categoria

- DurataOre

- Obbligatorio

- Attivo


## AssegnazioneCorso

Campi suggeriti:

- AssegnazioneID

- CorsoID

- DipendenteID

- DataAssegnazione

- DataScadenza

- Stato

- DataCompletamento

Il modello dei dati proposto è indicativo. Il candidato può modificarlo o integrarlo, purché la soluzione permetta di soddisfare correttamente i requisiti funzionali, le validazioni, le ricerche, le statistiche e le regole di sicurezza previste.

## Dati iniziali per il test

L'applicazione deve essere inizializzata con dati realistici, sufficienti per testare:

- almeno un utente per ciascun ruolo previsto;

- le principali entità gestite dal sistema;

- almeno alcuni casi con stati diversi, ove siano previsti stati applicativi;

- casi utili a verificare filtri, ricerche, riepiloghi o statistiche;

- casi utili a verificare le regole di autorizzazione.

Il candidato deve fornire le credenziali degli utenti di test.

## Indicazioni tecniche

L'applicazione deve essere composta almeno da:

## Frontend

- applicazione web CSR;

- interfaccia per svolgere tutti i casi d'uso richiesti;

- comunicazione con il backend tramite API;

- gestione degli stati di caricamento, errore e conferma almeno nei punti principali.

## Backend

- servizio applicativo che espone API consumate dal frontend;

- gestione della logica applicativa;

- gestione di autenticazione e autorizzazione;

- accesso al database;

- validazione dei dati ricevuti dal client.

## Database

- database relazionale;

- tabelle e relazioni necessarie alla persistenza dei dati;

- vincoli coerenti con il modello applicativo, quando opportuno.


## Note per la valutazione

La prova sarà valutata considerando in particolare:

- correttezza funzionale dell'applicazione;

- completezza dei casi d'uso implementati;

- qualità e usabilità del frontend;

- corretta implementazione di autenticazione e autorizzazione;

- corretta gestione delle validazioni;

- coerenza del modello dei dati;

- progettazione e implementazione delle API;

- possibilità di testare le API con strumenti adeguati;

- presenza di dati iniziali realistici;

- organizzazione, leggibilità e manutenibilità del codice;

- eventuale deployment dell'applicazione.

## Deployment e consegna

Il deployment dell'applicazione non è indispensabile, ma contribuisce all'attribuzione di punteggio aggiuntivo.

Se effettuato, l'applicazione deve essere pubblicata su un server accessibile pubblicamente. L'URL di accesso deve contenere nome e cognome dell'allievo.

## Esempio:

https://app-nome-cognome.nomehost.dominio

Devono essere consegnati o resi disponibili:

- URL del frontend, se pubblicato;

- eventuale URL della documentazione API o dello strumento di test API;

- credenziali di test per gli utenti previsti;

- codice sorgente dell'applicazione;

- eventuali istruzioni necessarie per eseguire l'applicazione.
