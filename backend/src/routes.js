const express = require('express');
const router = express.Router();

const AuthController = require('./controllers/AuthController');
const MerchantController = require('./controllers/MerchantController');
const ProductController = require('./controllers/ProductController');
const StoreController = require('./controllers/StoreController');
const OrderController = require('./controllers/OrderController');
const DashboardController = require('./controllers/DashboardController');
const HomeController = require('./controllers/HomeController');

const authMiddleware = require('./middlewares/authMiddleware');
const roleMiddleware = require('./middlewares/roleMiddleware');
const validate = require('./middlewares/validate');
const { registerSchema, loginSchema } = require('./schemas/authSchemas');
const upload = require('./middlewares/uploadMiddleware');

// PUBLIC ROUTES (No token required)
router.post('/users', validate(registerSchema), AuthController.register);
router.post('/login', validate(loginSchema), AuthController.login);
router.get('/home', HomeController.index);
router.get('/stores', HomeController.listStores);
router.get('/products/:id', HomeController.getProductDetails);
router.get('/stores/:id', HomeController.getStoreDetails);

// PROTECTED ROUTES (Token required, any role)
router.get('/products', authMiddleware, (req, res) => {
  res.json({ 
    message: 'Access granted! You are in the protected area',
    userId: req.userId,
    userRole: req.userRole 
  });
});

// MERCHANT & ADMIN ROUTES
router.post('/merchant/products', authMiddleware, roleMiddleware(['MERCHANT']), upload.single('image'), ProductController.create);
router.get('/merchant/products', authMiddleware, roleMiddleware(['MERCHANT']), ProductController.index);
router.put('/merchant/products/:id', authMiddleware, roleMiddleware(['MERCHANT']), upload.single('image'), ProductController.update);
router.delete('/merchant/products/:id', authMiddleware, roleMiddleware(['MERCHANT']), ProductController.delete);
router.patch('/merchant/orders/:id', authMiddleware, roleMiddleware(['MERCHANT']), MerchantController.updateOrderStatus);
router.post('/merchant/store-setup', authMiddleware, roleMiddleware(['MERCHANT']), 
  upload.fields([{ name: 'logo', maxCount: 1 }, { name: 'banner', maxCount: 1 }]), StoreController.setupStore);
router.get('/merchant/my-store', authMiddleware, roleMiddleware(['MERCHANT']), StoreController.getStore);
router.get('/merchant/orders', authMiddleware, roleMiddleware(['MERCHANT']), OrderController.index);
router.put('/merchant/orders/:id/status', authMiddleware, roleMiddleware(['MERCHANT']), OrderController.updateStatus);
router.post('/checkout', authMiddleware, OrderController.create);
router.get('/merchant/dashboard/sales', authMiddleware, roleMiddleware(['MERCHANT']), MerchantController.getSalesStats);
router.get('/merchant/dashboard', authMiddleware, roleMiddleware(['MERCHANT']), DashboardController.getDashboardData);

// ADMIN EXCLUSIVE ROUTES
// router.delete('/products/:id', authMiddleware, roleMiddleware(['ADMIN']), ProductController.delete);

module.exports = router;