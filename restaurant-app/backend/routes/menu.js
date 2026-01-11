const express = require('express');
const { getCategories, getMenuItems, addCategory, addMenuItem } = require('../controllers/menuController');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/categories', getCategories);
router.get('/items', getMenuItems);
router.post('/categories', auth, addCategory);
router.post('/items', auth, addMenuItem);

module.exports = router;