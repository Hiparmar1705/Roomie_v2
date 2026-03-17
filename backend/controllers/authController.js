const bcrypt = require('bcryptjs');
const pool = require('../db');
const { generateToken } = require('../middleware');

// Get user by ID
exports.getUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await pool.query(
      'SELECT userid, name, email, phonenumber, role FROM users WHERE userid = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      user: result.rows[0],
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Register new user
exports.register = async (req, res) => {
  try {
    const { Email, PhoneNumber, Password, Role, Name } = req.body;

    // Validate required fields based on role
    if (!Password || !Role || !Name) {
      return res.status(400).json({ error: 'Password, role, and name are required' });
    }

    if (Role === 'Student' && !Email) {
      return res.status(400).json({ error: 'Email is required for students' });
    }

    if (Role === 'Landlord' && !PhoneNumber) {
      return res.status(400).json({ error: 'Phone number is required for landlords' });
    }

    // Validate role
    if (!['Student', 'Landlord', 'Admin'].includes(Role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    // Check if user exists
    const userExists = await pool.query('SELECT userid FROM users WHERE email = $1 OR phonenumber = $2', [Email, PhoneNumber]);
    if (userExists.rows.length > 0) {
      return res.status(409).json({ error: 'User already exists' });
    }

    // Hash password
    const PasswordHash = await bcrypt.hash(Password, 10);

    // Insert user
    const result = await pool.query(
      'INSERT INTO users (email, phonenumber, passwordhash, role, name) VALUES ($1, $2, $3, $4, $5) RETURNING userid, name, email, role',
      [Email, PhoneNumber, PasswordHash, Role, Name]
    );

    const user = result.rows[0];
    const token = generateToken(user);

    res.status(201).json({
      message: 'User registered successfully',
      user,
      token,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { identifier, password, role } = req.body; // identifier can be email or phone

    console.log('Login attempt:', { identifier, role });

    if (!identifier || !password || !role) {
      return res.status(400).json({ error: 'Identifier, password, and role are required' });
    }

    // Find user by email or phone
    const result = await pool.query(
      'SELECT userid, name, email, passwordhash, role FROM users WHERE (email = $1 OR phonenumber = $1) AND role = $2 AND accountstatus = $3',
      [identifier, role, 'Active']
    );

    console.log('Query result rows:', result.rows.length);
    console.log('Raw row data:', result.rows[0]);
    console.log('User found:', result.rows[0] ? { userid: result.rows[0].userid, email: result.rows[0].email, role: result.rows[0].role } : 'No user found');

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials or account suspended' });
    }

    const user = result.rows[0];

    // Verify password
    const validPassword = await bcrypt.compare(password, user.passwordhash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user);

    res.json({
      message: 'Login successful',
      user: { userid: user.userid, name: user.name, email: user.email, role: user.role },
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get current user details
exports.getCurrentUser = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT userid, email, phonenumber, role, name, accountstatus FROM users WHERE userid = $1',
      [req.user.userid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const { Name, PhoneNumber } = req.body;

    const result = await pool.query(
      'UPDATE users SET name = COALESCE($1, name), phonenumber = COALESCE($2, phonenumber), updated_at = CURRENT_TIMESTAMP WHERE userid = $3 RETURNING userid, email, phonenumber, role, name',
      [Name, PhoneNumber, req.user.userid]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'Profile updated successfully',
      user: result.rows[0],
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
