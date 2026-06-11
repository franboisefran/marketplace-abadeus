module.exports = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.userRole || !allowedRoles.includes(req.userRole)) {
      return res.status(403).json({ error: 'Acesso negado! Você não tem permissão para esta ação' });
    }
    
    return next();
  };
};