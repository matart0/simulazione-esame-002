const specificaSwagger = {
  openapi: '3.0.0',
  info: {
    title: 'API Academy aziendale',
    version: '1.0.0',
    description: 'Documentazione e test delle API REST per la gestione dei percorsi formativi interni.',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Server locale di sviluppo',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  paths: {
    '/api/utenti/register': {
      post: {
        tags: ['Utenti'],
        summary: 'Registrazione nuovo utente',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['nome', 'cognome', 'email', 'password'],
                properties: {
                  nome: { type: 'string', example: 'Paolo' },
                  cognome: { type: 'string', example: 'Gialli' },
                  email: { type: 'string', example: 'paolo.gialli@academy.it' },
                  password: { type: 'string', example: 'Password123!' },
                  ruolo: { type: 'string', enum: ['dipendente', 'referente'], example: 'dipendente' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Utente registrato con token JWT' },
          400: { description: 'Dati non validi' },
          409: { description: 'Email già registrata' },
        },
      },
    },
    '/api/utenti/login': {
      post: {
        tags: ['Utenti'],
        summary: 'Autenticazione utente',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'referente@academy.it' },
                  password: { type: 'string', example: 'Password123!' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Login riuscito con token JWT' },
          400: { description: 'Campi mancanti' },
          401: { description: 'Credenziali non valide' },
        },
      },
    },
    '/api/utenti/me': {
      get: {
        tags: ['Utenti'],
        summary: 'Profilo utente autenticato',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Dati profilo corrente' },
          401: { description: 'Non autenticato' },
        },
      },
    },
    '/api/utenti/dipendenti': {
      get: {
        tags: ['Utenti'],
        summary: 'Elenco dipendenti (solo referente)',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Lista dei dipendenti' },
          401: { description: 'Non autenticato' },
          403: { description: 'Accesso negato ai non referenti' },
        },
      },
    },
    '/api/corsi': {
      get: {
        tags: ['Corsi'],
        summary: 'Elenco corsi del catalogo (solo referente)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'categoria', in: 'query', schema: { type: 'string' }, description: 'Filtra per categoria' },
          { name: 'attivo', in: 'query', schema: { type: 'boolean' }, description: 'Filtra per stato attivo/non attivo' },
        ],
        responses: {
          200: { description: 'Lista corsi' },
          403: { description: 'Solo referente' },
        },
      },
      post: {
        tags: ['Corsi'],
        summary: 'Creazione nuovo corso (solo referente)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['titolo', 'categoria', 'durata_ore'],
                properties: {
                  titolo: { type: 'string', example: 'Docker base' },
                  descrizione: { type: 'string', example: 'Introduzione a container e compose.' },
                  categoria: { type: 'string', example: 'Tecnologia' },
                  durata_ore: { type: 'number', example: 4 },
                  obbligatorio: { type: 'boolean', example: false },
                  attivo: { type: 'boolean', example: true },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Corso creato' },
          400: { description: 'Validazione fallita' },
        },
      },
    },
    '/api/corsi/{id}': {
      get: {
        tags: ['Corsi'],
        summary: 'Dettaglio corso (solo referente)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Dettaglio corso' },
          404: { description: 'Corso non trovato' },
        },
      },
      put: {
        tags: ['Corsi'],
        summary: 'Modifica corso (solo referente)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['titolo', 'categoria', 'durata_ore'],
                properties: {
                  titolo: { type: 'string', example: 'Docker base aggiornato' },
                  descrizione: { type: 'string', example: 'Descrizione aggiornata.' },
                  categoria: { type: 'string', example: 'Tecnologia' },
                  durata_ore: { type: 'number', example: 5 },
                  obbligatorio: { type: 'boolean', example: false },
                  attivo: { type: 'boolean', example: true },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Corso aggiornato' },
          400: { description: 'Dati non validi' },
          404: { description: 'Corso non trovato' },
        },
      },
      delete: {
        tags: ['Corsi'],
        summary: 'Elimina corso privo di assegnazioni (solo referente)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Corso eliminato' },
          404: { description: 'Corso non trovato' },
          409: { description: 'Corso collegato ad assegnazioni' },
        },
      },
    },
    '/api/corsi/{id}/disattiva': {
      put: {
        tags: ['Corsi'],
        summary: 'Disattiva corso (solo referente)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Corso disattivato' },
          404: { description: 'Corso non trovato' },
        },
      },
    },
    '/api/assegnazioni-corsi': {
      get: {
        tags: ['Assegnazioni'],
        summary: 'Elenco assegnazioni (dipendente vede solo le proprie)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'stato',
            in: 'query',
            schema: { type: 'string', enum: ['Assegnato', 'Completato', 'Scaduto', 'Annullato'] },
          },
          { name: 'categoria', in: 'query', schema: { type: 'string' } },
          { name: 'corso_id', in: 'query', schema: { type: 'integer' } },
          { name: 'dipendente_id', in: 'query', schema: { type: 'integer' }, description: 'Solo per referente' },
          {
            name: 'scadenza',
            in: 'query',
            schema: { type: 'string' },
            description: 'scaduti, in_scadenza, futuri oppure data YYYY-MM-DD',
          },
        ],
        responses: {
          200: { description: 'Elenco assegnazioni' },
        },
      },
      post: {
        tags: ['Assegnazioni'],
        summary: 'Assegna un corso attivo a un dipendente (solo referente)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['corso_id', 'dipendente_id', 'data_scadenza'],
                properties: {
                  corso_id: { type: 'integer', example: 6 },
                  dipendente_id: { type: 'integer', example: 2 },
                  data_assegnazione: { type: 'string', example: '2026-12-09' },
                  data_scadenza: { type: 'string', example: '2026-12-31' },
                },
              },
            },
          },
        },
        responses: {
          201: { description: 'Assegnazione creata' },
          400: { description: 'Corso non attivo, date o dati non validi' },
        },
      },
    },
    '/api/assegnazioni-corsi/{id}': {
      get: {
        tags: ['Assegnazioni'],
        summary: 'Dettaglio assegnazione',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Dettaglio assegnazione' },
          403: { description: 'Accesso negato ad assegnazione di altro dipendente' },
          404: { description: 'Assegnazione non trovata' },
        },
      },
      put: {
        tags: ['Assegnazioni'],
        summary: 'Modifica assegnazione (solo referente)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  corso_id: { type: 'integer' },
                  dipendente_id: { type: 'integer' },
                  data_assegnazione: { type: 'string', example: '2026-12-09' },
                  data_scadenza: { type: 'string', example: '2026-12-31' },
                  stato: { type: 'string', enum: ['Assegnato', 'Completato', 'Scaduto', 'Annullato'] },
                  data_completamento: { type: 'string', nullable: true },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Assegnazione aggiornata' },
          400: { description: 'Validazione fallita' },
        },
      },
      delete: {
        tags: ['Assegnazioni'],
        summary: 'Elimina assegnazione (solo referente)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Assegnazione eliminata' },
          404: { description: 'Assegnazione non trovata' },
        },
      },
    },
    '/api/assegnazioni-corsi/{id}/annulla': {
      put: {
        tags: ['Assegnazioni'],
        summary: 'Annulla assegnazione (solo referente)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Assegnazione annullata' },
          400: { description: 'Impossibile annullare assegnazione già completata' },
        },
      },
    },
    '/api/assegnazioni-corsi/{id}/completa': {
      put: {
        tags: ['Assegnazioni'],
        summary: 'Segna assegnazione come completata (solo dipendente proprietario)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Assegnazione completata' },
          400: { description: 'Stato non completabile' },
          403: { description: 'Non sei il dipendente assegnatario' },
        },
      },
    },
    '/api/statistiche/academy': {
      get: {
        tags: ['Statistiche'],
        summary: 'Riepilogo corsi assegnati e completati per mese e categoria (solo referente)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'mese', in: 'query', schema: { type: 'string', example: '2026-10' } },
          { name: 'da_mese', in: 'query', schema: { type: 'string', example: '2026-10' } },
          { name: 'a_mese', in: 'query', schema: { type: 'string', example: '2026-12' } },
          { name: 'categoria', in: 'query', schema: { type: 'string', example: 'Sicurezza' } },
          { name: 'dipendente_id', in: 'query', schema: { type: 'integer' } },
        ],
        responses: {
          200: { description: 'Dati aggregati per mese e categoria' },
          403: { description: 'Solo referente' },
        },
      },
    },
  },
};

module.exports = specificaSwagger;
