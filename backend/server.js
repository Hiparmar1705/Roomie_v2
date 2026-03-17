require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const http = require('http');
const socketIo = require('socket.io');
const multer = require('multer');
const initializeDatabase = require('./initDb');

// Import routes
const authRoutes = require('./routes/authRoutes');
const propertyRoutes = require('./routes/propertyRoutes');
const favoritesRoutes = require('./routes/favoritesRoutes');
const messageRoutes = require('./routes/messageRoutes');
const imageRoutes = require('./routes/imageRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});
const PORT = process.env.PORT || 3000;

// ============ MIDDLEWARE ============
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// CORS configuration
app.use(cors({
  origin: ['http://localhost:8081', 'http://localhost:8082', 'http://localhost:8092', 'http://localhost:3000'],
  credentials: true,
}));

// Create uploads directory if it doesn't exist
const uploadDir = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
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

// Serve static files for uploads
app.use('/uploads', express.static(uploadDir));

// ============ ROUTES ============
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api', favoritesRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/images', imageRoutes);
app.use('/api/admin', adminRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

// ============ SOCKET.IO SETUP ============
const connectedUsers = new Map();

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // User joins their personal room
  socket.on('join', (userId) => {
    socket.join(userId);
    socket.userId = userId; // Store userId on socket
    connectedUsers.set(userId, socket.id);
    console.log(`User ${userId} joined room`);
  });

  // Handle private messages
  socket.on('private_message', async (data) => {
    const { receiverId, message, conversationId } = data;
    const senderId = socket.userId;

    if (!senderId) {
      socket.emit('message_error', { error: 'Not authenticated' });
      return;
    }

    try {
      // Save message to database
      const pool = require('./db');
      const result = await pool.query(
        'INSERT INTO messages (ConversationID, SenderID, ReceiverID, MessageContent) VALUES ($1, $2, $3, $4) RETURNING *',
        [conversationId, senderId, receiverId, message]
      );

      const savedMessage = result.rows[0];

      // Emit to receiver if online
      if (connectedUsers.has(receiverId)) {
        io.to(receiverId).emit('new_message', {
          message: savedMessage,
        });
      }

      // Emit back to sender for confirmation
      socket.emit('message_sent', savedMessage);
    } catch (error) {
      console.error('Message send error:', error);
      socket.emit('message_error', { error: 'Failed to send message' });
    }
  });

  // Handle typing indicators
  socket.on('typing', (data) => {
    const { receiverId, isTyping } = data;
    if (connectedUsers.has(receiverId)) {
      io.to(receiverId).emit('user_typing', { senderId: socket.userId, isTyping });
    }
  });

  socket.on('disconnect', () => {
    // Remove user from connected users
    for (const [userId, socketId] of connectedUsers.entries()) {
      if (socketId === socket.id) {
        connectedUsers.delete(userId);
        console.log(`User ${userId} disconnected`);
        break;
      }
    }
  });
});

// ============ START SERVER ============
const startServer = async () => {
  try {
    // Initialize database first
    await initializeDatabase();

    // Start express server
    server.listen(PORT, () => {
      console.log(`
╔══════════════════════════════════════╗
║  🚀 Roomie Backend Server Started    ║
║  Port: ${PORT}                           ║
║  Environment: ${process.env.NODE_ENV || 'development'}        ║
╚══════════════════════════════════════╝
      `);
      console.log(`📚 API Documentation:`);
      console.log(`   Health: GET /api/health`);
      console.log(`   Auth: /api/auth`);
      console.log(`   Properties: /api/properties`);
      console.log(`   Favorites: /api/favorites`);
      console.log(`   Reviews: /api/reviews`);
      console.log(`   Messages: /api/messages`);
      console.log(`   Images: /api/images`);
      console.log(`   Admin: /api/admin`);
      console.log(`   WebSocket: ws://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;
