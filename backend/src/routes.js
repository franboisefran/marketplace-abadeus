const express = require('express');
const router = express.Router();

const AuthController = require('./controllers/AuthController');
const authMiddleware = require('./middlewares/authMiddleware');
const validate = require('./middlewares/validate');
const { registerSchema, loginSchema } = require('./schemas/authSchemas');

// ROTAS PÚBLICAS
router.post('/usuarios', validate(registerSchema), AuthController.register);
router.post('/login', validate(loginSchema), AuthController.login);

// ROTAS PRIVADAS
router.get('/produtos', authMiddleware, (req, res) => {
  res.json({ 
    message: 'Acesso liberado! Você está na área protegida',
    userId: req.userId 
  });
});

module.exports = router;