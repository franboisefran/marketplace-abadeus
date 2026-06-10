const express = require('express');
const router = express.Router();

const AuthController = require('./controllers/AuthController');
const authMiddleware = require('./middlewares/authMiddleware');

// ==========================================
// ROTAS PÚBLICAS
// ==========================================
router.post('/usuarios', AuthController.cadastrar);
router.post('/login', AuthController.login);

// ==========================================
// ROTAS PRIVADAS
// ==========================================
router.get('/produtos', authMiddleware, (req, res) => {
  res.json({ 
    mensagem: 'Acesso liberado! Você está na área protegida',
    usuarioId: req.usuarioId 
  });
});

module.exports = router;