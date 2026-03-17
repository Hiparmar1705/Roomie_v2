const express = require('express');
const multer = require('multer');
const imageController = require('../controllers/imageController');
const { authMiddleware } = require('../middleware');

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5242880 }, // 5MB default
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, and WebP are allowed'));
    }
  },
});

// Public routes
router.get('/listing/:listingId', imageController.getListingImages);

// Protected routes
router.post('/listing/:listingId', authMiddleware, upload.array('images', 10), imageController.uploadListingImages);
router.delete('/:imageId', authMiddleware, imageController.deleteListingImage);

module.exports = router;
