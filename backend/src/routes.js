const express = require('express');
const router = express.Router();

const AuthController = require('./controllers/AuthController');
const authMiddleware = require('./middlewares/authMiddleware');

// ROTAS PÚBLICAS
router.post('/usuarios', AuthController.register);
router.post('/login', AuthController.login);

// ROTAS PRIVADAS
router.get('/produtos', authMiddleware, (req, res) => {
  res.json({ 
    message: 'Acesso liberado! Você está na área protegida',
    userId: req.userId 
  });
});

module.exports = router;