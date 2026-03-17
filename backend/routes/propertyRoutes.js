const express = require('express');
const listingController = require('../controllers/propertyController');
const { authMiddleware } = require('../middleware');
const multer = require('multer');

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, process.env.UPLOAD_DIR || './uploads');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + require('path').extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

const router = express.Router();

// Public routes
router.get('/', listingController.getAllListings);
router.get('/:listingId', listingController.getListingById);

// Protected routes
router.post('/', authMiddleware, upload.array('images', 5), listingController.createListing);
router.put('/:listingId', authMiddleware, listingController.updateListing);
router.delete('/:listingId', authMiddleware, listingController.deleteListing);
router.get('/landlord/my-listings', authMiddleware, listingController.getLandlordListings);

module.exports = router;
