const express = require('express');
const authController = require('../controllers/authController');
const { authMiddleware } = require('../middleware');

const router = express.Router();

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);

// Protected routes
router.get('/user/:userId', authMiddleware, authController.getUser);
router.get('/me', authMiddleware, authController.getCurrentUser);
router.put('/profile', authMiddleware, authController.updateProfile);

module.exports = router;
