const express = require('express');
const router = express.Router();

const AuthController = require('./controllers/AuthController');
// const ProductController = require('./controllers/ProductController'); 

const authMiddleware = require('./middlewares/authMiddleware');
const roleMiddleware = require('./middlewares/roleMiddleware');
const validate = require('./middlewares/validate');
const { registerSchema, loginSchema } = require('./schemas/authSchemas');

// PUBLIC ROUTES (No token required)
router.post('/users', validate(registerSchema), AuthController.register);
router.post('/login', validate(loginSchema), AuthController.login);

// PROTECTED ROUTES (Token required, any role)
router.get('/products', authMiddleware, (req, res) => {
  res.json({ 
    message: 'Access granted! You are in the protected area',
    userId: req.userId,
    userRole: req.userRole 
  });
});

// MERCHANT & ADMIN ROUTES
// router.post('/products', authMiddleware, roleMiddleware(['MERCHANT', 'ADMIN']), ProductController.create);

// ADMIN EXCLUSIVE ROUTES
// router.delete('/products/:id', authMiddleware, roleMiddleware(['ADMIN']), ProductController.delete);

module.exports = router;