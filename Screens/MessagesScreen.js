import React, { useState, useEffect, useRef } from 'react';
import { View, Text, FlatList, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../contexts/apiService';
import io from 'socket.io-client';

export default function MessagesScreen({ route, navigation }) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const socketRef = useRef(null);

  useEffect(() => {
    if (user) {
      fetchConversations();
      setupSocket();

      // Handle navigation from DetailScreen with landlordId
      if (route.params?.landlordId) {
        handleContactLandlord(route.params.landlordId);
      }
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [user]);

  const setupSocket = () => {
    socketRef.current = io('http://localhost:3000');

    socketRef.current.on('connect', () => {
      console.log('Connected to socket');
      socketRef.current.emit('join', user.UserID);
    });

    socketRef.current.on('new_message', (data) => {
      // Refresh conversations when new message arrives
      fetchConversations();
    });

    socketRef.current.on('disconnect', () => {
      console.log('Disconnected from socket');
    });
  };

  const handleContactLandlord = async (landlordId) => {
    try {
      // First get the landlord's info
      const userResponse = await apiService.getUser(landlordId);
      const landlord = userResponse.user;

      // Then find or create conversation
      const response = await apiService.findOrCreateConversation(landlordId);
      const conversation = {
        ConversationID: response.conversationId,
        otherUser: {
          UserID: landlordId,
          Name: landlord.name
        }
      };
      navigation.navigate('Chat', { conversation });
    } catch (error) {
      console.error('Failed to start conversation:', error);
      Alert.alert('Error', 'Failed to start conversation');
    }
  };

  const fetchConversations = async () => {
    try {
      const response = await apiService.getConversations();
      setConversations(response.conversations || []);
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
      Alert.alert('Error', 'Failed to load conversations');
    } finally {
      setLoading(false);
    }
  };

  const openConversation = (conversation) => {
    navigation.navigate('Chat', { conversation });
  };

  const renderConversation = ({ item }) => (
    <TouchableOpacity style={styles.conversationItem} onPress={() => openConversation(item)}>
      <View style={styles.conversationContent}>
        <Text style={styles.conversationName}>
          {item.otherUser.Name}
        </Text>
        <Text style={styles.lastMessage} numberOfLines={1}>
          {item.lastMessage || 'No messages yet'}
        </Text>
      </View>
      <View style={styles.conversationMeta}>
        <Text style={styles.timestamp}>
          {item.lastMessageTime ? new Date(item.lastMessageTime).toLocaleDateString() : ''}
        </Text>
        {item.unreadCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>{item.unreadCount}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.loginPrompt}>Please login to view messages</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
      </View>

      <FlatList
        data={conversations}
        keyExtractor={item => item.ConversationID}
        renderItem={renderConversation}
        contentContainerStyle={{ padding: 15 }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No conversations yet</Text>
        }
        refreshing={loading}
        onRefresh={fetchConversations}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  conversationItem: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
  },
  conversationContent: { flex: 1 },
  conversationName: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 5 },
  lastMessage: { fontSize: 14, color: '#666' },
  conversationMeta: { alignItems: 'flex-end' },
  timestamp: { fontSize: 12, color: '#999', marginBottom: 5 },
  unreadBadge: {
    backgroundColor: '#2E7D32',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  unreadText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#999', fontSize: 16 },
  loginPrompt: { textAlign: 'center', marginTop: 50, color: '#666', fontSize: 16 }
});