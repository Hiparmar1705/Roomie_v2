import React, { useState, useEffect, useRef } from 'react';
import { View, Text, FlatList, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../contexts/apiService';
import io from 'socket.io-client';

export default function ChatScreen({ route, navigation }) {
  const { conversation } = route.params;
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const socketRef = useRef(null);
  const flatListRef = useRef(null);

  useEffect(() => {
    fetchMessages();
    setupSocket();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const setupSocket = () => {
    socketRef.current = io('http://localhost:3000');

    socketRef.current.on('connect', () => {
      socketRef.current.emit('join', user.UserID);
    });

    socketRef.current.on('new_message', (data) => {
      if (data.message.ConversationID === conversation.ConversationID) {
        setMessages(prev => [...prev, data.message]);
        // Scroll to bottom
        setTimeout(() => {
          flatListRef.current?.scrollToEnd();
        }, 100);
      }
    });
  };

  const fetchMessages = async () => {
    try {
      const response = await apiService.getConversation(conversation.ConversationID);
      setMessages(response.messages || []);
      setTimeout(() => {
        flatListRef.current?.scrollToEnd();
      }, 100);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    try {
      const messageData = {
        receiverId: conversation.otherUser.UserID,
        message: newMessage.trim(),
        conversationId: conversation.ConversationID,
      };

      // Optimistically add message to UI
      const tempMessage = {
        MessageID: Date.now().toString(),
        SenderID: user.UserID,
        ReceiverID: conversation.otherUser.UserID,
        MessageContent: newMessage.trim(),
        Timestamp: new Date().toISOString(),
        ConversationID: conversation.ConversationID,
      };

      setMessages(prev => [...prev, tempMessage]);
      setNewMessage('');

      // Send via socket
      socketRef.current.emit('private_message', messageData);

      // Also send via API as backup
      await apiService.sendMessage(messageData);

      setTimeout(() => {
        flatListRef.current?.scrollToEnd();
      }, 100);
    } catch (error) {
      console.error('Failed to send message:', error);
      // Remove optimistic message on error
      setMessages(prev => prev.slice(0, -1));
    }
  };

  const renderMessage = ({ item }) => {
    const isOwnMessage = item.SenderID === user.UserID;

    return (
      <View style={[
        styles.messageContainer,
        isOwnMessage ? styles.ownMessage : styles.otherMessage
      ]}>
        <Text style={[
          styles.messageText,
          isOwnMessage ? styles.ownMessageText : styles.otherMessageText
        ]}>
          {item.MessageContent}
        </Text>
        <Text style={[
          styles.timestamp,
          isOwnMessage ? styles.ownTimestamp : styles.otherTimestamp
        ]}>
          {new Date(item.Timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{conversation.otherUser.Name}</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView
        style={styles.chatContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={90}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={item => item.MessageID}
          renderItem={renderMessage}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        />

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={newMessage}
            onChangeText={setNewMessage}
            placeholder="Type a message..."
            multiline
          />
          <TouchableOpacity
            style={[styles.sendButton, !newMessage.trim() && styles.sendButtonDisabled]}
            onPress={sendMessage}
            disabled={!newMessage.trim()}
          >
            <Ionicons name="send" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0'
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', flex: 1, textAlign: 'center' },
  chatContainer: { flex: 1 },
  messagesList: { padding: 15 },
  messageContainer: { marginBottom: 10, maxWidth: '80%' },
  ownMessage: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  otherMessage: { alignSelf: 'flex-start', alignItems: 'flex-start' },
  messageText: { padding: 12, borderRadius: 18, fontSize: 16 },
  ownMessageText: { backgroundColor: '#2E7D32', color: '#fff' },
  otherMessageText: { backgroundColor: '#fff', color: '#333', borderWidth: 1, borderColor: '#e0e0e0' },
  timestamp: { fontSize: 12, marginTop: 2 },
  ownTimestamp: { color: '#666', textAlign: 'right' },
  otherTimestamp: { color: '#999', textAlign: 'left' },
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    alignItems: 'flex-end'
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    maxHeight: 100,
    fontSize: 16
  },
  sendButton: {
    backgroundColor: '#2E7D32',
    borderRadius: 25,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center'
  },
  sendButtonDisabled: { backgroundColor: '#ccc' }
});