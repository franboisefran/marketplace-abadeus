const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const routes = require('./src/routes');

const app = express();

// ==========================================
// Só aceita requisições vindas do React local
// ==========================================
app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

// ==========================================
// Limita cada IP a 100 chamadas a cada 15 minutos
// ==========================================
const limitador = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 100, 
  message: { erro: 'Muitas tentativas de acesso. Tente novamente mais tarde!' }
});
app.use(limitador);

app.use(express.json());

// ==========================================
// CONEXÃO COM AS ROTAS
// ==========================================
app.use('/', routes);

const PORTA = 3000;
app.listen(PORTA, () => {
  console.log(`Servidor rodando blindado na porta ${PORTA}`);
});