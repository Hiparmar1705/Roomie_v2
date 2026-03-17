const pool = require('../db');

// Get all reports (admin only)
exports.getAllReports = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT r.*, l.Title as listing_title, u.Name as reporter_name
      FROM reports r
      JOIN listings l ON r.ReportedListingID = l.ListingID
      JOIN users u ON r.ReporterID = u.UserID
      ORDER BY r.DateReported DESC
    `);

    res.json({
      reports: result.rows,
    });
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Report a listing
exports.reportListing = async (req, res) => {
  try {
    const { listingId } = req.params;
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({ error: 'Reason is required' });
    }

    // Check if listing exists
    const listingCheck = await pool.query('SELECT ListingID FROM listings WHERE ListingID = $1', [listingId]);
    if (listingCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    const result = await pool.query(
      'INSERT INTO reports (ReporterID, ReportedListingID, Reason) VALUES ($1, $2, $3) RETURNING *',
      [req.user.UserID, listingId, reason]
    );

    // Increment report count
    await pool.query('UPDATE listings SET ReportCount = ReportCount + 1 WHERE ListingID = $1', [listingId]);

    res.status(201).json({
      message: 'Report submitted successfully',
      report: result.rows[0],
    });
  } catch (error) {
    console.error('Report listing error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Suspend user (admin only)
exports.suspendUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await pool.query(
      'UPDATE users SET AccountStatus = $1 WHERE UserID = $2 RETURNING UserID, Name, Email, AccountStatus',
      ['Suspended', userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'User suspended successfully',
      user: result.rows[0],
    });
  } catch (error) {
    console.error('Suspend user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Ban user (admin only)
exports.banUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await pool.query(
      'UPDATE users SET AccountStatus = $1 WHERE UserID = $2 RETURNING UserID, Name, Email, AccountStatus',
      ['Banned', userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'User banned successfully',
      user: result.rows[0],
    });
  } catch (error) {
    console.error('Ban user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get all users (admin only)
exports.getAllUsers = async (req, res) => {
  try {
    const result = await pool.query('SELECT UserID, Name, Email, PhoneNumber, Role, AccountStatus FROM users ORDER BY created_at DESC');

    res.json({
      users: result.rows,
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Delete listing (admin only)
exports.deleteListingAdmin = async (req, res) => {
  try {
    const { listingId } = req.params;

    await pool.query('DELETE FROM listings WHERE ListingID = $1', [listingId]);

    res.json({ message: 'Listing deleted by admin' });
  } catch (error) {
    console.error('Delete listing admin error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};