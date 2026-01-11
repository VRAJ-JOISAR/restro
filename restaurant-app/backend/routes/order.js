const express = require('express');
const { 
  createOrder, 
  getOrders, 
  getAllOrders, 
  getActiveOrders,
  updateOrderStatus,
  generateInvoice,
  getOrderById
} = require('../controllers/orderController');
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');

const router = express.Router();

// Customer routes
router.post('/', auth, createOrder);
router.get('/my-orders', auth, getOrders);

// Owner routes (protected) - MUST come before /:orderId to avoid route conflicts
router.get('/all-orders', auth, roleAuth('owner'), getAllOrders);
router.get('/active-orders', auth, roleAuth('owner'), getActiveOrders);

// Dynamic routes - MUST come after specific routes
router.get('/:orderId', auth, getOrderById);
router.patch('/:orderId/status', auth, roleAuth('owner'), updateOrderStatus);
router.post('/:orderId/invoice', auth, roleAuth('owner'), generateInvoice);

module.exports = router;