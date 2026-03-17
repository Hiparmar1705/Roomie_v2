const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authMiddleware, adminMiddleware } = require('../middleware');

// Admin routes - all require admin role
router.get('/reports', authMiddleware, adminMiddleware, adminController.getAllReports);
router.get('/users', authMiddleware, adminMiddleware, adminController.getAllUsers);
router.put('/users/:userId/suspend', authMiddleware, adminMiddleware, adminController.suspendUser);
router.put('/users/:userId/ban', authMiddleware, adminMiddleware, adminController.banUser);
router.delete('/listings/:listingId', authMiddleware, adminMiddleware, adminController.deleteListingAdmin);

// User routes - require authentication
router.post('/listings/:listingId/report', authMiddleware, adminController.reportListing);

module.exports = router;