const express = require('express');
const {
  getTotalSales,
  getTopSellingItems,
  getTopCategories,
  getDailyRevenue,
  getMonthlyRevenue,
  getItemCounts
} = require('../controllers/analyticsController');
const auth = require('../middleware/auth');
const roleAuth = require('../middleware/roleAuth');

const router = express.Router();

// All analytics routes are owner-only
router.get('/total-sales', auth, roleAuth('owner'), getTotalSales);
router.get('/top-items', auth, roleAuth('owner'), getTopSellingItems);
router.get('/top-categories', auth, roleAuth('owner'), getTopCategories);
router.get('/daily-revenue', auth, roleAuth('owner'), getDailyRevenue);
router.get('/monthly-revenue', auth, roleAuth('owner'), getMonthlyRevenue);
router.get('/item-counts', auth, roleAuth('owner'), getItemCounts);

module.exports = router;

