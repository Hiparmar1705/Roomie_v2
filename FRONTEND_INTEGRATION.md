# Frontend-Backend Integration Guide

This guide explains how to connect your React Native Expo app to the Roomie backend API.

## 🔗 Quick Start

### 1. Update Your Frontend API Configuration

Create a file `frontend/config/api.js` (or similar):

```javascript
const API_BASE_URL = 'http://localhost:3000/api'; // Development
// const API_BASE_URL = 'https://your-deployed-api.com/api'; // Production

export const API_ENDPOINTS = {
  // Auth
  AUTH_REGISTER: `${API_BASE_URL}/auth/register`,
  AUTH_LOGIN: `${API_BASE_URL}/auth/login`,
  AUTH_ME: `${API_BASE_URL}/auth/me`,
  AUTH_PROFILE: `${API_BASE_URL}/auth/profile`,

  // Properties
  PROPERTIES_LIST: `${API_BASE_URL}/properties`,
  PROPERTIES_DETAIL: (id) => `${API_BASE_URL}/properties/${id}`,
  PROPERTIES_CREATE: `${API_BASE_URL}/properties`,
  PROPERTIES_UPDATE: (id) => `${API_BASE_URL}/properties/${id}`,
  PROPERTIES_DELETE: (id) => `${API_BASE_URL}/properties/${id}`,
  PROPERTIES_MY: `${API_BASE_URL}/properties/landlord/my-properties`,

  // Favorites
  FAVORITES_ADD: (id) => `${API_BASE_URL}/favorites/${id}`,
  FAVORITES_REMOVE: (id) => `${API_BASE_URL}/favorites/${id}`,
  FAVORITES_LIST: `${API_BASE_URL}/favorites`,

  // Reviews
  REVIEWS_ADD: (id) => `${API_BASE_URL}/reviews/${id}`,
  REVIEWS_GET: (id) => `${API_BASE_URL}/reviews/${id}`,
  REVIEWS_DELETE: (id) => `${API_BASE_URL}/reviews/${id}`,

  // Messages
  MESSAGES_SEND: `${API_BASE_URL}/messages/send`,
  MESSAGES_CONVERSATION: (id) => `${API_BASE_URL}/messages/conversation/${id}`,
  MESSAGES_LIST: `${API_BASE_URL}/messages/conversations`,
  MESSAGES_UNREAD: `${API_BASE_URL}/messages/unread`,

  // Images
  IMAGES_UPLOAD: (id) => `${API_BASE_URL}/images/property/${id}`,
  IMAGES_GET: (id) => `${API_BASE_URL}/images/property/${id}`,
  IMAGES_DELETE: (id) => `${API_BASE_URL}/images/${id}`,
};

export default API_BASE_URL;
```

### 2. Create an API Service

Create `frontend/services/apiService.js`:

```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_ENDPOINTS } from '../config/api';

const getHeaders = async (includeAuth = true) => {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (includeAuth) {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  return headers;
};

export const apiService = {
  // AUTH ENDPOINTS
  async register(email, phone, password, role, firstName, lastName) {
    const response = await fetch(API_ENDPOINTS.AUTH_REGISTER, {
      method: 'POST',
      headers: await getHeaders(false),
      body: JSON.stringify({ email, phone, password, role, firstName, lastName }),
    });
    return response.json();
  },

  async login(identifier, password, role) {
    const response = await fetch(API_ENDPOINTS.AUTH_LOGIN, {
      method: 'POST',
      headers: await getHeaders(false),
      body: JSON.stringify({ identifier, password, role }),
    });
    return response.json();
  },

  async getCurrentUser() {
    const response = await fetch(API_ENDPOINTS.AUTH_ME, {
      headers: await getHeaders(),
    });
    return response.json();
  },

  async updateProfile(firstName, lastName, bio, phone) {
    const response = await fetch(API_ENDPOINTS.AUTH_PROFILE, {
      method: 'PUT',
      headers: await getHeaders(),
      body: JSON.stringify({ firstName, lastName, bio, phone }),
    });
    return response.json();
  },

  // PROPERTIES ENDPOINTS
  async getProperties(search, city, priceMin, priceMax, roomType, page = 1) {
    let url = `${API_ENDPOINTS.PROPERTIES_LIST}?page=${page}`;
    if (search) url += `&search=${search}`;
    if (city) url += `&city=${city}`;
    if (priceMin) url += `&priceMin=${priceMin}`;
    if (priceMax) url += `&priceMax=${priceMax}`;
    if (roomType) url += `&roomType=${roomType}`;

    const response = await fetch(url, {
      headers: await getHeaders(false),
    });
    return response.json();
  },

  async getPropertyById(propertyId) {
    const response = await fetch(API_ENDPOINTS.PROPERTIES_DETAIL(propertyId), {
      headers: await getHeaders(false),
    });
    return response.json();
  },

  async createProperty(propertyData) {
    const response = await fetch(API_ENDPOINTS.PROPERTIES_CREATE, {
      method: 'POST',
      headers: await getHeaders(),
      body: JSON.stringify(propertyData),
    });
    return response.json();
  },

  async updateProperty(propertyId, propertyData) {
    const response = await fetch(API_ENDPOINTS.PROPERTIES_UPDATE(propertyId), {
      method: 'PUT',
      headers: await getHeaders(),
      body: JSON.stringify(propertyData),
    });
    return response.json();
  },

  async deleteProperty(propertyId) {
    const response = await fetch(API_ENDPOINTS.PROPERTIES_DELETE(propertyId), {
      method: 'DELETE',
      headers: await getHeaders(),
    });
    return response.json();
  },

  // FAVORITES ENDPOINTS
  async addToFavorites(propertyId) {
    const response = await fetch(API_ENDPOINTS.FAVORITES_ADD(propertyId), {
      method: 'POST',
      headers: await getHeaders(),
    });
    return response.json();
  },

  async removeFromFavorites(propertyId) {
    const response = await fetch(API_ENDPOINTS.FAVORITES_REMOVE(propertyId), {
      method: 'DELETE',
      headers: await getHeaders(),
    });
    return response.json();
  },

  async getFavorites() {
    const response = await fetch(API_ENDPOINTS.FAVORITES_LIST, {
      headers: await getHeaders(),
    });
    return response.json();
  },

  // REVIEWS ENDPOINTS
  async addReview(propertyId, rating, comment) {
    const response = await fetch(API_ENDPOINTS.REVIEWS_ADD(propertyId), {
      method: 'POST',
      headers: await getHeaders(),
      body: JSON.stringify({ rating, comment }),
    });
    return response.json();
  },

  async getReviews(propertyId) {
    const response = await fetch(API_ENDPOINTS.REVIEWS_GET(propertyId), {
      headers: await getHeaders(false),
    });
    return response.json();
  },

  // MESSAGES ENDPOINTS
  async sendMessage(receiverId, propertyId, messageText) {
    const response = await fetch(API_ENDPOINTS.MESSAGES_SEND, {
      method: 'POST',
      headers: await getHeaders(),
      body: JSON.stringify({ receiverId, propertyId, messageText }),
    });
    return response.json();
  },

  async getConversation(userId) {
    const response = await fetch(API_ENDPOINTS.MESSAGES_CONVERSATION(userId), {
      headers: await getHeaders(),
    });
    return response.json();
  },

  async getConversations() {
    const response = await fetch(API_ENDPOINTS.MESSAGES_LIST, {
      headers: await getHeaders(),
    });
    return response.json();
  },

  // IMAGE ENDPOINTS
  async uploadImages(propertyId, imageUris) {
    const formData = new FormData();
    
    imageUris.forEach((uri, index) => {
      formData.append('images', {
        uri,
        type: 'image/jpeg',
        name: `property-${propertyId}-${index}.jpg`,
      });
    });

    const response = await fetch(API_ENDPOINTS.IMAGES_UPLOAD(propertyId), {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${await AsyncStorage.getItem('authToken')}`,
      },
      body: formData,
    });
    return response.json();
  },
};

export default apiService;
```

### 3. Update AuthContext to Use Backend

Update `contexts/AuthContext.js`:

```javascript
import React, { createContext, useState, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiService } from '../services/apiService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  const login = async (identifier, password, role) => {
    try {
      setLoading(true);
      const response = await apiService.login(identifier, password, role);
      
      if (response.token) {
        await AsyncStorage.setItem('authToken', response.token);
        setUser(response.user);
        return { success: true };
      } else {
        return { success: false, error: response.error };
      }
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (email, phone, password, role, firstName, lastName) => {
    try {
      setLoading(true);
      const response = await apiService.register(email, phone, password, role, firstName, lastName);
      
      if (response.token) {
        await AsyncStorage.setItem('authToken', response.token);
        setUser(response.user);
        return { success: true };
      } else {
        return { success: false, error: response.error };
      }
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem('authToken');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
```

### 4. Update LoginScreen

Update `Screens/LoginScreen.js`:

```javascript
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/apiService';

export default function LoginScreen({ navigation }) {
  const { login, loading } = useAuth();
  const [role, setRole] = useState('Student');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!identifier || !password) {
      Alert.alert('Validation Error', 'Please enter both identifier and password');
      return;
    }

    if (role === 'Student' && !identifier.toLowerCase().endsWith('@unbc.ca')) {
      Alert.alert('Validation Error', 'Students must use @unbc.ca email');
      return;
    }

    const result = await login(identifier, password, role);
    
    if (result.success) {
      navigation.replace('MainTabs');
    } else {
      Alert.alert('Login Failed', result.error || 'Invalid credentials');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Roomie</Text>
      <View style={styles.tabContainer}>
        {['Student', 'Landlord'].map((r) => (
          <TouchableOpacity key={r} style={[styles.tab, role === r && styles.activeTab]} onPress={() => setRole(r)}>
            <Text style={role === r ? styles.activeTabText : styles.tabText}>{r}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput
        style={styles.input}
        placeholder={role === 'Student' ? "user@unbc.ca" : "Email or Phone"}
        value={identifier}
        onChangeText={setIdentifier}
        editable={!loading}
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        editable={!loading}
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Sign In</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 30, justifyContent: 'center', backgroundColor: '#fff' },
  title: { fontSize: 36, fontWeight: 'bold', color: '#2E7D32', textAlign: 'center', marginBottom: 40 },
  tabContainer: { flexDirection: 'row', backgroundColor: '#f0f0f0', borderRadius: 10, padding: 5, marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  activeTab: { backgroundColor: '#2E7D32' },
  tabText: { color: '#666', fontWeight: 'bold' },
  activeTabText: { color: '#fff', fontWeight: 'bold' },
  input: { height: 55, borderWidth: 1, borderColor: '#ddd', borderRadius: 10, paddingHorizontal: 15, marginBottom: 20 },
  button: { backgroundColor: '#2E7D32', height: 55, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});
```

### 5. Update HomeScreen to Fetch Real Data

```javascript
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TextInput, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiService } from '../services/apiService';

export default function HomeScreen({ navigation }) {
  const [search, setSearch] = useState('');
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchProperties();
  }, []);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const response = await apiService.getProperties(search, null, null, null, null, page);
      setProperties(response.properties || []);
    } catch (error) {
      console.error('Error fetching properties:', error);
    }
    setLoading(false);
  };

  const handleSearch = () => {
    setPage(1);
    fetchProperties();
  };

  const renderRoom = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('Details', { room: item })}
    >
      {item.images && item.images.length > 0 && (
        <Image source={{ uri: item.images[0] }} style={styles.image} />
      )}
      <View style={styles.info}>
        <Text style={styles.price}>${item.price_per_month}/mo</Text>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.type}>{item.room_type || 'Shared Room'}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Find a Room</Text>
        <TextInput
          style={styles.searchBar}
          placeholder="Search by title..."
          value={search}
          onChangeText={setSearch}
          onEndEditing={handleSearch}
        />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#2E7D32" style={styles.loader} />
      ) : (
        <FlatList
          data={properties}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderRoom}
          contentContainerStyle={{ padding: 15 }}
          ListEmptyComponent={<Text style={styles.emptyText}>No properties found.</Text>}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { padding: 20, backgroundColor: '#fff' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 15 },
  searchBar: { height: 45, backgroundColor: '#f1f1f1', borderRadius: 10, paddingHorizontal: 15 },
  card: { backgroundColor: '#fff', borderRadius: 15, marginBottom: 20, elevation: 3, overflow: 'hidden' },
  image: { width: '100%', height: 180 },
  info: { padding: 15 },
  price: { fontSize: 20, fontWeight: 'bold', color: '#2E7D32' },
  title: { fontSize: 16, color: '#333', marginTop: 5 },
  type: { fontSize: 14, color: '#888', marginTop: 3 },
  loader: { flex: 1, justifyContent: 'center' },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#999' },
});
```

## 🔧 Installation in Frontend

Make sure your frontend has these dependencies:

```bash
npm install @react-native-async-storage/async-storage

# If not already installed:
npm install @react-navigation/native @react-navigation/bottom-tabs react-native-safe-area-context
```

## 🚀 Running Backend & Frontend Together

### Terminal 1: Start Backend
```bash
cd backend
npm run dev
```

### Terminal 2: Start Frontend
```bash
expo start
# or
npm start
```

## ✅ Testing the Integration

1. Register a new user through the app
2. Login with your credentials
3. View properties from the database
4. Create a new property (as landlord)
5. Add to favorites
6. Leave a review

## 🔄 Common Integration Issues

### CORS Error
- Make sure backend is running
- Check `FRONTEND_URL` in `.env`

### 404 Not Found
- Verify API endpoint URLs are correct
- Check backend is running on correct port

###  Network Error
- On Android: Use `10.0.2.2` instead of `localhost`
- On iOS: Use `localhost` or real IP address

## 📱 Android Network Configuration

For Android emulator to reach your local backend:

```javascript
// In api.js
const API_BASE_URL = Platform.OS === 'android' 
  ? 'http://10.0.2.2:3000/api'  // Android emulator
  : 'http://localhost:3000/api';  // iOS simulator or physical device
```

---

**Now your app is connected to a real backend! 🎉**
