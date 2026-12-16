const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const specificaSwagger = require('./swagger');
const { inizializzaDatabase } = require('./inizializzaDb');
const rotteUtenti = require('./rotte/utenti');
const rotteCorsi = require('./rotte/corsi');
const rotteAssegnazioni = require('./rotte/assegnazioni');
const rotteStatistiche = require('./rotte/statistiche');

const app = express();
const PORTA = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json());

app.get('/api/salute', (req, res) => {
  res.json({ stato: 'ok' });
});

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(specificaSwagger));
app.use('/api/utenti', rotteUtenti);
app.use('/api/corsi', rotteCorsi);
app.use('/api/assegnazioni-corsi', rotteAssegnazioni);
app.use('/api/statistiche', rotteStatistiche);

// Gestione centralizzata delle rotte API non trovate
app.use('/api', (req, res) => {
  res.status(404).json({ errore: 'Risorsa non trovata' });
});

const cartellaFrontend = path.join(__dirname, '..', 'web', 'dist');
const indiceFrontend = path.join(cartellaFrontend, 'index.html');

if (fs.existsSync(indiceFrontend)) {
  app.use(express.static(cartellaFrontend));
  app.get('*', (req, res) => {
    res.sendFile(indiceFrontend);
  });
} else {
  app.use((req, res) => {
    res.status(404).json({ errore: 'Risorsa non trovata' });
  });
}

// Gestione centralizzata degli errori
app.use((err, req, res, next) => {
  console.error('Errore server:', err);
  res.status(err.status || 500).json({
    errore: err.message || 'Errore interno del server',
  });
});

async function avviaServer() {
  try {
    await inizializzaDatabase();
    app.listen(PORTA, () => {
      console.log(`Server API Academy in ascolto sulla porta ${PORTA}`);
    });
  } catch (err) {
    console.error('Impossibile avviare il server:', err);
    process.exit(1);
  }
}

avviaServer();
