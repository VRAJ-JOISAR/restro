const express = require('express');
const { register, login } = require('../controllers/authController');
const { validateUser } = require('../middleware/validate');

const router = express.Router();

// For register: only validate email and password
router.post('/register', validateUser, register);

// For login: no strict validation, let controller handle it
router.post('/login', (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password required' });
  }
  next();
}, login);

module.exports = router;