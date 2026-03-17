import React, { createContext, useState, useContext, useEffect } from 'react';
import { View, Text, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiService from './apiService';

const AuthContext = createContext();

// Storage helper that works on both native and web
const storage = {
  getItem: async (key) => {
    if (Platform.OS === 'web') {
      return localStorage.getItem(key);
    } else {
      return await AsyncStorage.getItem(key);
    }
  },
  setItem: async (key, value) => {
    if (Platform.OS === 'web') {
      localStorage.setItem(key, value);
    } else {
      await AsyncStorage.setItem(key, value);
    }
  },
  removeItem: async (key) => {
    if (Platform.OS === 'web') {
      localStorage.removeItem(key);
    } else {
      await AsyncStorage.removeItem(key);
    }
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for stored token on app start
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      const token = await storage.getItem('authToken');
      if (token) {
        // Set token in apiService - assume it's valid for now
        apiService.getToken = () => Promise.resolve(token);
        // Don't try to validate on startup to avoid blocking the UI
        // Validation will happen when making actual API calls
      }
    } catch (error) {
      console.error('Auth storage check failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (identifier, password, role) => {
    try {
      const response = await apiService.login(identifier, password, role);

      // Store token
      await storage.setItem('authToken', response.token);

      // Set token in apiService
      apiService.getToken = () => Promise.resolve(response.token);

      // Set user data
      setUser(response.user);

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const register = async (userData) => {
    try {
      const response = await apiService.register(userData);

      // Store token
      await storage.setItem('authToken', response.token);

      // Set token in apiService
      apiService.getToken = () => Promise.resolve(response.token);

      // Set user data
      setUser(response.user);

      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    try {
      await storage.removeItem('authToken');
      apiService.getToken = () => Promise.resolve(null);
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isLandlord: user?.Role === 'Landlord',
    isStudent: user?.Role === 'Student',
    isAdmin: user?.Role === 'Admin',
  };

  if (loading) {
    // Show loading screen while checking auth
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5' }}>
        <Text style={{ fontSize: 18, color: '#666' }}>Loading ROOMIE...</Text>
      </View>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);