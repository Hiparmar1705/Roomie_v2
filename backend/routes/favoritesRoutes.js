const express = require('express');
const favoritesController = require('../controllers/favoritesController');
const { authMiddleware } = require('../middleware');

const router = express.Router();

// All routes require authentication
router.post('/favorites/:propertyId', authMiddleware, favoritesController.addToFavorites);
router.delete('/favorites/:propertyId', authMiddleware, favoritesController.removeFromFavorites);
router.get('/favorites', authMiddleware, favoritesController.getUserFavorites);

// Reviews
router.post('/reviews/:propertyId', authMiddleware, favoritesController.addReview);
router.get('/reviews/:propertyId', favoritesController.getListingReviews);
router.delete('/reviews/:reviewId', authMiddleware, favoritesController.deleteReview);

module.exports = router;
