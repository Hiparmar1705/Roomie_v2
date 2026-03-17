const pool = require('../db');

// Add listing to favorites
exports.addToFavorites = async (req, res) => {
  try {
    const { listingId } = req.params;

    // Check if listing exists
    const listingCheck = await pool.query('SELECT ListingID FROM listings WHERE ListingID = $1', [listingId]);
    if (listingCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    // Add to favorites
    const result = await pool.query(
      'INSERT INTO favorites (user_id, listing_id) VALUES ($1, $2) ON CONFLICT (user_id, listing_id) DO NOTHING RETURNING *',
      [req.user.UserID, listingId]
    );

    res.json({
      message: 'Added to favorites',
      favorite: result.rows[0] || { user_id: req.user.UserID, listing_id: listingId },
    });
  } catch (error) {
    console.error('Add favorite error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Remove listing from favorites
exports.removeFromFavorites = async (req, res) => {
  try {
    const { listingId } = req.params;

    const result = await pool.query('DELETE FROM favorites WHERE user_id = $1 AND listing_id = $2', [req.user.UserID, listingId]);

    res.json({ message: 'Removed from favorites' });
  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get user's favorites
exports.getUserFavorites = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT l.* FROM listings l INNER JOIN favorites f ON l.ListingID = f.listing_id WHERE f.user_id = $1 ORDER BY f.created_at DESC',
      [req.user.UserID]
    );

    res.json({
      favorites: result.rows,
    });
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Add review
exports.addReview = async (req, res) => {
  try {
    const { listingId } = req.params;
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    // Check if listing exists
    const listingCheck = await pool.query('SELECT ListingID FROM listings WHERE ListingID = $1', [listingId]);
    if (listingCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    const result = await pool.query(
      'INSERT INTO reviews (listing_id, reviewer_id, rating, comment) VALUES ($1, $2, $3, $4) RETURNING *',
      [listingId, req.user.UserID, rating, comment || null]
    );

    res.status(201).json({
      message: 'Review added successfully',
      review: result.rows[0],
    });
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get listing reviews
exports.getListingReviews = async (req, res) => {
  try {
    const { listingId } = req.params;

    const result = await pool.query(
      'SELECT id, rating, comment, reviewer_id, created_at FROM reviews WHERE listing_id = $1 ORDER BY created_at DESC',
      [listingId]
    );

    // Calculate average rating
    const avgResult = await pool.query('SELECT AVG(rating) as avg_rating FROM reviews WHERE listing_id = $1', [listingId]);
    const averageRating = avgResult.rows[0]?.avg_rating || 0;

    res.json({
      reviews: result.rows,
      averageRating: Math.round(averageRating * 10) / 10,
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Delete review
exports.deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;

    // Check if user is the reviewer
    const reviewCheck = await pool.query('SELECT reviewer_id FROM reviews WHERE id = $1', [reviewId]);
    if (reviewCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Review not found' });
    }

    if (reviewCheck.rows[0].reviewer_id !== req.user.UserID) {
      return res.status(403).json({ error: 'Not authorized to delete this review' });
    }

    await pool.query('DELETE FROM reviews WHERE id = $1', [reviewId]);

    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
