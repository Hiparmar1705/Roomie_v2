import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';
import { useNavigation } from '@react-navigation/native';
import apiService from '../contexts/apiService';

export default function ProfileScreen() {
  const { user, logout, isLandlord, isAdmin } = useAuth();
  const navigation = useNavigation();
  const [favorites, setFavorites] = useState([]);
  const [myListings, setMyListings] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchUserData();
    }
  }, [user]);

  const fetchUserData = async () => {
    setLoading(true);
    try {
      if (isLandlord) {
        const listingsResponse = await apiService.getLandlordListings();
        setMyListings(listingsResponse.listings || []);
      }

      const favoritesResponse = await apiService.getFavorites();
      setFavorites(favoritesResponse.favorites || []);
    } catch (error) {
      console.error('Failed to fetch user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            logout();
            navigation.replace('Login');
          }
        }
      ]
    );
  };

  const renderStats = () => {
    if (isLandlord) {
      return (
        <View style={styles.statsContainer}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{myListings.length}</Text>
            <Text style={styles.statLabel}>Listings</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{favorites.length}</Text>
            <Text style={styles.statLabel}>Favorites</Text>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.statsContainer}>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>{favorites.length}</Text>
          <Text style={styles.statLabel}>Favorites</Text>
        </View>
      </View>
    );
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.loginPrompt}>Please login to view your profile</Text>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => navigation.replace('Login')}
          >
            <Text style={styles.loginButtonText}>Login</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <Image
              source={{ uri: `https://ui-avatars.com/api/?name=${user.Name}&background=2E7D32&color=fff` }}
              style={styles.avatar}
            />
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{user.Role}</Text>
            </View>
          </View>

          <Text style={styles.name}>{user.Name}</Text>
          <Text style={styles.email}>
            {user.Role === 'Student' ? user.Email : user.PhoneNumber}
          </Text>

          {renderStats()}
        </View>

        <View style={styles.menu}>
          {isLandlord && (
            <TouchableOpacity style={styles.menuItem}>
              <Text style={styles.menuText}>My Listings</Text>
              <Text style={styles.menuArrow}>›</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuText}>Favorites</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuText}>Messages</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>

          {isAdmin && (
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => navigation.navigate('AdminPanel')}
            >
              <Text style={styles.menuText}>Admin Panel</Text>
              <Text style={styles.menuArrow}>›</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuText}>Settings</Text>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  scrollContent: { flexGrow: 1 },
  content: { flex: 1, padding: 20, alignItems: 'center', justifyContent: 'center' },
  header: { backgroundColor: '#fff', padding: 30, alignItems: 'center', marginBottom: 20 },
  avatarContainer: { marginBottom: 15, alignItems: 'center' },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: '#2E7D32' },
  roleBadge: { marginTop: -12, backgroundColor: '#2E7D32', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  roleText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  name: { fontSize: 24, fontWeight: 'bold', color: '#333', marginBottom: 5 },
  email: { fontSize: 16, color: '#666', marginBottom: 20 },
  statsContainer: { flexDirection: 'row', justifyContent: 'center' },
  stat: { alignItems: 'center', marginHorizontal: 20 },
  statNumber: { fontSize: 24, fontWeight: 'bold', color: '#2E7D32' },
  statLabel: { fontSize: 14, color: '#666' },
  menu: { backgroundColor: '#fff', marginBottom: 20 },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  menuText: { fontSize: 16, color: '#333' },
  menuArrow: { fontSize: 20, color: '#ccc' },
  logoutButton: { margin: 20, padding: 15, alignItems: 'center' },
  logoutText: { color: '#d9534f', fontSize: 16, fontWeight: 'bold' },
  loginPrompt: { fontSize: 18, color: '#666', marginBottom: 20, textAlign: 'center' },
  loginButton: { backgroundColor: '#2E7D32', padding: 15, borderRadius: 10, width: '80%', alignItems: 'center' },
  loginButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});