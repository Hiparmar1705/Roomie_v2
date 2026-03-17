const { v4: uuidv4 } = require('uuid');

// Find or create conversation between two users
exports.findOrCreateConversation = async (req, res) => {
  try {
    const { otherUserId } = req.body;
    const currentUserId = req.user.UserID;

    if (!otherUserId) {
      return res.status(400).json({ error: 'otherUserId is required' });
    }

    // Check if a conversation already exists between these users
    const existingConversation = await pool.query(`
      SELECT DISTINCT ConversationID
      FROM messages
      WHERE (SenderID = $1 AND ReceiverID = $2) OR (SenderID = $2 AND ReceiverID = $1)
      LIMIT 1
    `, [currentUserId, otherUserId]);

    let conversationId;

    if (existingConversation.rows.length > 0) {
      conversationId = existingConversation.rows[0].conversationid;
    } else {
      // Create new conversation ID
      conversationId = uuidv4();
    }

    res.json({
      conversationId: conversationId,
      otherUserId: otherUserId,
    });
  } catch (error) {
    console.error('Find or create conversation error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Send message
exports.sendMessage = async (req, res) => {
  try {
    const { ReceiverID, ConversationID, MessageContent } = req.body;

    if (!ReceiverID || !MessageContent) {
      return res.status(400).json({ error: 'ReceiverID and MessageContent are required' });
    }

    // Check if receiver exists
    const receiverCheck = await pool.query('SELECT UserID FROM users WHERE UserID = $1', [ReceiverID]);
    if (receiverCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Receiver not found' });
    }

    const result = await pool.query(
      'INSERT INTO messages (ConversationID, SenderID, ReceiverID, MessageContent) VALUES ($1, $2, $3, $4) RETURNING *',
      [ConversationID || uuidv4(), req.user.UserID, ReceiverID, MessageContent]
    );

    res.status(201).json({
      message: 'Message sent successfully',
      data: result.rows[0],
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get conversation by conversation ID
exports.getConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;

    const result = await pool.query(
      'SELECT * FROM messages WHERE ConversationID = $1 ORDER BY Timestamp ASC',
      [conversationId]
    );

    res.json({
      messages: result.rows,
    });
  } catch (error) {
    console.error('Get conversation error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get all conversations for user
exports.getUserConversations = async (req, res) => {
  try {
    const userId = req.user.UserID;

    // Get conversations with last message and other user info
    const result = await pool.query(`
      SELECT DISTINCT ON (m.ConversationID)
        m.ConversationID,
        m.Timestamp as lastMessageTime,
        m.MessageContent as lastMessage,
        CASE
          WHEN m.SenderID = $1 THEN u2.Name
          ELSE u1.Name
        END as otherUserName,
        CASE
          WHEN m.SenderID = $1 THEN m.ReceiverID
          ELSE m.SenderID
        END as otherUserId,
        (SELECT COUNT(*) FROM messages
         WHERE ConversationID = m.ConversationID
         AND ReceiverID = $1
         AND SenderID != $1) as unreadCount
      FROM messages m
      JOIN users u1 ON m.SenderID = u1.UserID
      JOIN users u2 ON m.ReceiverID = u2.UserID
      WHERE m.SenderID = $1 OR m.ReceiverID = $1
      ORDER BY m.ConversationID, m.Timestamp DESC
    `, [userId]);

    // Format the response to match frontend expectations
    const conversations = result.rows.map(row => ({
      ConversationID: row.conversationid,
      otherUser: {
        UserID: row.otheruserid,
        Name: row.otherusername
      },
      lastMessage: row.lastmessage,
      lastMessageTime: row.lastmessagetime,
      unreadCount: parseInt(row.unreadcount) || 0
    }));

    res.json({
      conversations: conversations,
    });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// Get unread message count
exports.getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.UserID;

    const result = await pool.query(
      'SELECT COUNT(*) as unread_count FROM messages WHERE ReceiverID = $1',
      [userId]
    );

    res.json({
      unreadCount: parseInt(result.rows[0].unread_count),
    });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
