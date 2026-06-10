const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ erro: 'Token não fornecido. Acesso negado!' });
  }

  const parts = authHeader.split(' ');

  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ erro: 'Token mal formatado!' });
  }

  const token = parts[1];

  jwt.verify(token, 'CHAVE_SECRETA_DO_SISTEMA_TROQUE_DEPOIS', (erro, decoded) => {
    if (erro) {
      return res.status(401).json({ erro: 'Token inválido ou expirado. Faça login novamente!' });
    }

    req.usuarioId = decoded.id;
    
    return next();
  });
};