const pool = require('../db');
const fs = require('fs');
const path = require('path');

// Upload listing images
exports.uploadListingImages = async (req, res) => {
  try {
    const { listingId } = req.params;

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    // Check if listing exists and user is the owner
    const listingCheck = await pool.query('SELECT LandlordID FROM listings WHERE ListingID = $1', [listingId]);
    if (listingCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (listingCheck.rows[0].LandlordID !== req.user.UserID) {
      return res.status(403).json({ error: 'Not authorized to upload images for this listing' });
    }

    const uploadedImages = [];

    for (const file of req.files) {
      const fileName = `${Date.now()}-${file.originalname}`;
      const filePath = path.join(process.env.UPLOAD_DIR || '/uploads', fileName);

      // Ensure upload directory exists
      const uploadDir = path.dirname(filePath);
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      // Save file
      fs.writeFileSync(filePath, file.buffer);

      // Save to database
      const imageUrl = `${process.env.API_BASE_URL}/uploads/${fileName}`;
      const result = await pool.query(
        'INSERT INTO property_images (listing_id, image_url, is_primary) VALUES ($1, $2, $3) RETURNING *',
        [listingId, imageUrl, uploadedImages.length === 0]
      );

      uploadedImages.push(result.rows[0]);
    }

    res.status(201).json({
      message: 'Images uploaded successfully',
      images: uploadedImages,
    });
  } catch (error) {
    console.error('Upload images error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get listing images
exports.getListingImages = async (req, res) => {
  try {
    const { listingId } = req.params;

    const result = await pool.query(
      'SELECT * FROM property_images WHERE listing_id = $1 ORDER BY is_primary DESC, created_at ASC',
      [listingId]
    );

    res.json({
      images: result.rows,
    });
  } catch (error) {
    console.error('Get listing images error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Delete listing image
exports.deleteListingImage = async (req, res) => {
  try {
    const { imageId } = req.params;

    // Get image details
    const imageCheck = await pool.query('SELECT image_url FROM property_images WHERE id = $1', [imageId]);
    if (imageCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Image not found' });
    }

    // Check if user is the listing owner
    const listingCheck = await pool.query(
      'SELECT LandlordID FROM listings WHERE ListingID = (SELECT listing_id FROM property_images WHERE id = $1)',
      [imageId]
    );

    if (listingCheck.rows[0].LandlordID !== req.user.UserID) {
      return res.status(403).json({ error: 'Not authorized to delete this image' });
    }

    // Delete image file
    const imageUrl = imageCheck.rows[0].image_url;
    const fileName = imageUrl.split('/').pop();
    const filePath = path.join(process.env.UPLOAD_DIR || '/uploads', fileName);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete from database
    await pool.query('DELETE FROM property_images WHERE id = $1', [imageId]);

    res.json({ message: 'Image deleted successfully' });
  } catch (error) {
    console.error('Delete image error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
