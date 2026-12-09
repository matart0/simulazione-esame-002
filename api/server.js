const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const specificaSwagger = require('./swagger');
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

// Gestione centralizzata delle rotte non trovate
app.use((req, res) => {
  res.status(404).json({ errore: 'Risorsa non trovata' });
});

// Gestione centralizzata degli errori
app.use((err, req, res, next) => {
  console.error('Errore server:', err);
  res.status(err.status || 500).json({
    errore: err.message || 'Errore interno del server',
  });
});

app.listen(PORTA, () => {
  console.log(`Server API Academy in ascolto sulla porta ${PORTA}`);
});
