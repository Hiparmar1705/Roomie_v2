const pool = require('../db');
const { v4: uuidv4 } = require('uuid');

// Get all listings with filters and search
exports.getAllListings = async (req, res) => {
  try {
    const { search, HousingType, Price, page = 1, limit = 10 } = req.query;

    let query = 'SELECT * FROM listings WHERE AvailabilityStatus = true';
    const params = [];

    if (search) {
      query += ` AND (Title ILIKE $${params.length + 1} OR Description ILIKE $${params.length + 1})`;
      params.push(`%${search}%`);
    }

    if (HousingType) {
      query += ` AND HousingType = $${params.length + 1}`;
      params.push(HousingType);
    }

    if (Price) {
      query += ` AND Price <= $${params.length + 1}`;
      params.push(Price);
    }

    // Get total count
    const countResult = await pool.query(query.replace('SELECT *', 'SELECT COUNT(*) as count'), params);
    const total = parseInt(countResult.rows[0].count);

    // Pagination
    const offset = (page - 1) * limit;
    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

    res.json({
      listings: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get listings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get listing by ID with images and reviews
exports.getListingById = async (req, res) => {
  try {
    const { listingId } = req.params;

    const listingResult = await pool.query('SELECT * FROM listings WHERE ListingID = $1', [listingId]);
    if (listingResult.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    const listing = listingResult.rows[0];

    // Get images
    const imagesResult = await pool.query('SELECT image_url FROM property_images WHERE listing_id = $1', [listingId]);
    listing.images = imagesResult.rows.map(img => img.image_url);

    // Get reviews
    const reviewsResult = await pool.query(
      'SELECT id, rating, comment, reviewer_id, created_at FROM reviews WHERE listing_id = $1 ORDER BY created_at DESC',
      [listingId]
    );
    listing.reviews = reviewsResult.rows;

    res.json(listing);
  } catch (error) {
    console.error('Get listing error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Create new listing (landlord only)
exports.createListing = async (req, res) => {
  try {
    if (req.user.Role !== 'Landlord') {
      return res.status(403).json({ error: 'Only landlords can create listings' });
    }

    const { Title, Description, Price, HousingType, LocationLink } = req.body;

    if (!Title || !Description || !Price || !HousingType) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Start transaction
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Insert listing
      const listingResult = await client.query(
        'INSERT INTO listings (LandlordID, Title, Description, Price, HousingType, LocationLink) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
        [req.user.UserID, Title, Description, Price, HousingType, LocationLink]
      );

      const listing = listingResult.rows[0];

      // Handle image uploads
      if (req.files && req.files.length > 0) {
        const imageInserts = req.files.map((file, index) => {
          const imageUrl = `/uploads/${file.filename}`;
          return client.query(
            'INSERT INTO property_images (listing_id, image_url, is_primary) VALUES ($1, $2, $3)',
            [listing.ListingID, imageUrl, index === 0] // First image is primary
          );
        });

        await Promise.all(imageInserts);
      }

      await client.query('COMMIT');

      res.status(201).json({
        message: 'Listing created successfully',
        listing: listing,
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('Create listing error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Update listing
exports.updateListing = async (req, res) => {
  try {
    const { listingId } = req.params;
    const { Title, Description, Price, HousingType, LocationLink, AvailabilityStatus } = req.body;

    // Check if user is the owner
    const ownerResult = await pool.query('SELECT LandlordID FROM listings WHERE ListingID = $1', [listingId]);
    if (ownerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (ownerResult.rows[0].LandlordID !== req.user.UserID) {
      return res.status(403).json({ error: 'Not authorized to update this listing' });
    }

    const result = await pool.query(
      'UPDATE listings SET Title = COALESCE($1, Title), Description = COALESCE($2, Description), Price = COALESCE($3, Price), HousingType = COALESCE($4, HousingType), LocationLink = COALESCE($5, LocationLink), AvailabilityStatus = COALESCE($6, AvailabilityStatus), updated_at = CURRENT_TIMESTAMP WHERE ListingID = $7 RETURNING *',
      [Title, Description, Price, HousingType, LocationLink, AvailabilityStatus, listingId]
    );

    res.json({
      message: 'Listing updated successfully',
      listing: result.rows[0],
    });
  } catch (error) {
    console.error('Update listing error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Delete listing
exports.deleteListing = async (req, res) => {
  try {
    const { listingId } = req.params;

    // Check if user is the owner
    const ownerResult = await pool.query('SELECT LandlordID FROM listings WHERE ListingID = $1', [listingId]);
    if (ownerResult.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (ownerResult.rows[0].LandlordID !== req.user.UserID) {
      return res.status(403).json({ error: 'Not authorized to delete this listing' });
    }

    await pool.query('DELETE FROM listings WHERE ListingID = $1', [listingId]);

    res.json({ message: 'Listing deleted successfully' });
  } catch (error) {
    console.error('Delete listing error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get landlord's listings
exports.getLandlordListings = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM listings WHERE LandlordID = $1 ORDER BY created_at DESC', [req.user.UserID]);

    res.json({
      listings: result.rows,
    });
  } catch (error) {
    console.error('Get landlord listings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
