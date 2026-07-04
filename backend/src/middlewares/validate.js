const validate = (schema) => (req, res, next) => {
  try {
    schema.parse(req.body);
    next();
  } catch (error) {
    const issues = error.errors || error.issues || [];
    return res.status(400).json({ 
      error: 'Erro de validação',
      details: issues.map(e => e.message) 
    });
  }
};

module.exports = validate;