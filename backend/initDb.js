const pool = require('./db');

const initializeDatabase = async () => {
  try {
    console.log('🔧 Initializing database...');

    // Users Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        UserID UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        Name VARCHAR(255),
        Email VARCHAR(255) UNIQUE NOT NULL,
        PhoneNumber VARCHAR(15) UNIQUE,
        Role VARCHAR(50) NOT NULL CHECK (Role IN ('Student', 'Landlord', 'Admin')),
        PasswordHash VARCHAR(255) NOT NULL,
        AccountStatus VARCHAR(50) DEFAULT 'Active' CHECK (AccountStatus IN ('Active', 'Suspended', 'Banned')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Listings Table (renamed from properties)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS listings (
        ListingID UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        LandlordID UUID NOT NULL REFERENCES users(UserID) ON DELETE CASCADE,
        Title VARCHAR(255) NOT NULL,
        Description TEXT NOT NULL,
        Price DECIMAL(10, 2) NOT NULL,
        HousingType VARCHAR(50) NOT NULL,
        LocationLink VARCHAR(255),
        AvailabilityStatus BOOLEAN DEFAULT TRUE,
        ReportCount INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Property Images Table (updated for listings)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS property_images (
        id SERIAL PRIMARY KEY,
        listing_id UUID NOT NULL REFERENCES listings(ListingID) ON DELETE CASCADE,
        image_url VARCHAR(255) NOT NULL,
        is_primary BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Messages Table (updated with ConversationID)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS messages (
        MessageID UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        ConversationID UUID NOT NULL,
        SenderID UUID NOT NULL REFERENCES users(UserID) ON DELETE CASCADE,
        ReceiverID UUID NOT NULL REFERENCES users(UserID) ON DELETE CASCADE,
        MessageContent TEXT NOT NULL,
        Timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Reports Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS reports (
        ReportID UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        ReporterID UUID NOT NULL REFERENCES users(UserID) ON DELETE CASCADE,
        ReportedListingID UUID NOT NULL REFERENCES listings(ListingID) ON DELETE CASCADE,
        Reason TEXT NOT NULL,
        DateReported TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Favorites Table (updated for listings)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS favorites (
        id SERIAL PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES users(UserID) ON DELETE CASCADE,
        listing_id UUID NOT NULL REFERENCES listings(ListingID) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, listing_id)
      );
    `);

    // Reviews Table (updated for listings)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS reviews (
        id SERIAL PRIMARY KEY,
        listing_id UUID NOT NULL REFERENCES listings(ListingID) ON DELETE CASCADE,
        reviewer_id UUID NOT NULL REFERENCES users(UserID) ON DELETE CASCADE,
        rating INTEGER CHECK (rating >= 1 AND rating <= 5),
        comment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create Indexes for better performance
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_listings_landlord ON listings(LandlordID);
      CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites(user_id);
      CREATE INDEX IF NOT EXISTS idx_reviews_listing ON reviews(listing_id);
      CREATE INDEX IF NOT EXISTS idx_messages_receiver ON messages(ReceiverID);
    `);

    console.log('✅ Database initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization error:', error);
    process.exit(1);
  }
};

module.exports = initializeDatabase;
