const express = require('express');
const router = express.Router();

const AuthController = require('./controllers/AuthController');
const MerchantController = require('./controllers/MerchantController');
const ProductController = require('./controllers/ProductController');
const StoreController = require('./controllers/StoreController');
const OrderController = require('./controllers/OrderController');
const HomeController = require('./controllers/HomeController');
const UserController = require('./controllers/UserController');
const AdminController = require('./controllers/AdminController');
const ChatController = require('./controllers/ChatController');

const authMiddleware = require('./middlewares/authMiddleware');
const roleMiddleware = require('./middlewares/roleMiddleware');
const validate = require('./middlewares/validate');
const { registerSchema, loginSchema } = require('./schemas/authSchemas');
const upload = require('./middlewares/uploadMiddleware');

// PUBLIC ROUTES (No token required)
router.post('/users', validate(registerSchema), AuthController.register);
router.post('/login', validate(loginSchema), AuthController.login);
router.post('/refresh-token', AuthController.refresh);
router.post('/logout', AuthController.logout);
router.get('/home', HomeController.index);
router.get('/stores', HomeController.listStores);
router.get('/products/:id', HomeController.getProductDetails);
router.get('/stores/:id', HomeController.getStoreDetails);
router.get('/stores/:id/reviews', StoreController.getStoreReviews);

// PROTECTED ROUTES (Token required, any role)
router.get('/products', authMiddleware, (req, res) => {
  res.json({ 
    message: 'Access granted! You are in the protected area',
    userId: req.userId,
    userRole: req.userRole 
  });
});

// CHAT & MESSAGES ROUTES
router.get('/chat/stream', authMiddleware, ChatController.stream);
router.post('/chat/conversations', authMiddleware, ChatController.createConversation);
router.get('/chat/conversations', authMiddleware, ChatController.getConversations);
router.get('/chat/conversations/:id/messages', authMiddleware, ChatController.getMessages);
router.post('/chat/conversations/:id/messages', authMiddleware, ChatController.sendMessage);
router.post('/chat/messages/:id/offer-action', authMiddleware, ChatController.handleOfferAction);
router.post('/chat/conversations/:id/counter-offer', authMiddleware, ChatController.sendCounterOffer);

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
router.get('/merchant/dashboard', authMiddleware, roleMiddleware(['MERCHANT']), MerchantController.getDashboard);

// CLIENT ROUTES
router.put('/users/profile', authMiddleware, roleMiddleware(['CLIENT']), upload.single('avatar'), UserController.updateProfile);
router.get('/users/profile', authMiddleware, roleMiddleware(['CLIENT']), UserController.getProfile);
router.post('/users/address', authMiddleware, roleMiddleware(['CLIENT']), UserController.addAddress);
router.put('/users/address/:id', authMiddleware, roleMiddleware(['CLIENT']), UserController.updateAddress); 
router.delete('/users/address/:id', authMiddleware, roleMiddleware(['CLIENT']), UserController.deleteAddress);
router.post('/orders', authMiddleware, roleMiddleware(['CLIENT']), OrderController.create);
router.get('/orders/my-orders', authMiddleware, roleMiddleware(['CLIENT']), OrderController.listMyOrders);
router.get('/orders/:id', authMiddleware, roleMiddleware(['CLIENT']), OrderController.getOrderDetails);
router.post('/orders/:id/payment', authMiddleware, roleMiddleware(['CLIENT']), OrderController.processPayment);
router.post('/stores/:id/reviews', authMiddleware, StoreController.addReview);

// ADMIN EXCLUSIVE ROUTES
router.get('/admin/dashboard', authMiddleware, roleMiddleware(['ADMIN']), AdminController.getDashboardStats);
router.get('/admin/clients', authMiddleware, roleMiddleware(['ADMIN']), AdminController.listClients);
router.get('/admin/clients/:id', authMiddleware, roleMiddleware(['ADMIN']), AdminController.getClientDetails);
router.get('/admin/stores', authMiddleware, roleMiddleware(['ADMIN']), AdminController.listStores);
router.get('/admin/stores/:id', authMiddleware, roleMiddleware(['ADMIN']), AdminController.getStoreDetails);
router.get('/admin/orders', authMiddleware, roleMiddleware(['ADMIN']), AdminController.listOrders);
router.get('/admin/orders/:id', authMiddleware, roleMiddleware(['ADMIN']), AdminController.getOrderDetails);

module.exports = router;