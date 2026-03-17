const express = require('express');
const messageController = require('../controllers/messageController');
const { authMiddleware } = require('../middleware');

const router = express.Router();

// All routes require authentication
router.post('/conversation/find', authMiddleware, messageController.findOrCreateConversation);
router.post('/send', authMiddleware, messageController.sendMessage);
router.get('/conversation/:conversationId', authMiddleware, messageController.getConversation);
router.get('/conversations', authMiddleware, messageController.getUserConversations);
router.get('/unread', authMiddleware, messageController.getUnreadCount);

module.exports = router;
