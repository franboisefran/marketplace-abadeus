const jwt = require('jsonwebtoken');

const authMiddleware = {
  verifyToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ error: 'Acesso negado! Token não fornecido' });
    }

    const token = authHeader.split(' ')[1];

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded; 
      next();
    } catch (error) {
      return res.status(401).json({ error: 'Token inválido ou expirado!' });
    }
  },

  requireRole(allowedRoles) {
    return (req, res, next) => {
      if (!req.user || !allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ error: 'Acesso negado! Você não tem permissão para esta ação' });
      }
      next();
    };
  }
};

module.exports = authMiddleware;