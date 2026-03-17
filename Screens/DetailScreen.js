import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../contexts/apiService';

export default function DetailScreen({ route, navigation }) {
  const { listing } = route.params;
  const { user } = useAuth();
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkFavoriteStatus();
  }, []);

  const checkFavoriteStatus = async () => {
    if (!user) return;
    try {
      const response = await apiService.getFavorites();
      const favoriteIds = response.favorites.map(fav => fav.listing_id);
      setIsFavorite(favoriteIds.includes(listing.listingid));
    } catch (error) {
      console.error('Failed to check favorite status:', error);
    }
  };

  const toggleFavorite = async () => {
    if (!user) {
      Alert.alert('Login Required', 'Please login to add favorites');
      return;
    }

    setLoading(true);
    try {
      if (isFavorite) {
        await apiService.removeFromFavorites(listing.listingid);
        setIsFavorite(false);
      } else {
        await apiService.addToFavorites(listing.listingid);
        setIsFavorite(true);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update favorite');
    } finally {
      setLoading(false);
    }
  };

  const openMap = () => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(listing.locationlink)}`;
    Linking.openURL(url);
  };

  const contactLandlord = () => {
    if (!user) {
      Alert.alert('Login Required', 'Please login to contact landlord');
      return;
    }
    // Navigate to messaging screen with landlord
    navigation.navigate('Messages', { listing, landlordId: listing.landlordid });
  };

  const reportListing = () => {
    if (!user) {
      Alert.alert('Login Required', 'Please login to report listings');
      return;
    }

    Alert.alert(
      'Report Listing',
      'Are you sure you want to report this listing?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Report',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.reportListing(listing.listingid, 'Inappropriate content');
              Alert.alert('Success', 'Listing reported successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to report listing');
            }
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {listing.images && listing.images.length > 0 ? (
        <Image source={{ uri: `http://localhost:3000${listing.images[0]}` }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholderImage]}>
          <Ionicons name="home" size={80} color="#ccc" />
          <Text style={styles.placeholderText}>No Image Available</Text>
        </View>
      )}

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.price}>${listing.price}/month</Text>
          <Text style={styles.title}>{listing.title}</Text>
        </View>

        <TouchableOpacity onPress={toggleFavorite} disabled={loading}>
          {loading ? (
            <ActivityIndicator size="small" color="#2E7D32" />
          ) : (
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={28}
              color={isFavorite ? "#FF6B6B" : "#666"}
            />
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.desc}>{listing.description}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Details</Text>
          <Text style={styles.detail}>Type: {listing.housingtype}</Text>
          <Text style={styles.detail}>Location: {listing.locationlink.replace('https://maps.google.com/?q=', '').replace(/\+/g, ' ')}</Text>
          <Text style={styles.detail}>Status: {listing.availabilitystatus ? 'Available' : 'Unavailable'}</Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.mapButton} onPress={openMap}>
            <Ionicons name="location" size={20} color="#fff" />
            <Text style={styles.mapButtonText}>View Location</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactButton} onPress={contactLandlord}>
            <Ionicons name="chatbubble" size={20} color="#fff" />
            <Text style={styles.contactButtonText}>Message Landlord</Text>
          </TouchableOpacity>
        </View>

        {user && (
          <TouchableOpacity style={styles.reportButton} onPress={reportListing}>
            <Ionicons name="flag" size={16} color="#666" />
            <Text style={styles.reportButtonText}>Report Listing</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  image: { width: '100%', height: 250 },
  placeholderImage: { backgroundColor: '#f5f5f5', justifyContent: 'center', alignItems: 'center' },
  placeholderText: { color: '#ccc', fontSize: 16, marginTop: 10 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: 20, paddingBottom: 10 },
  headerLeft: { flex: 1 },
  price: { fontSize: 28, fontWeight: 'bold', color: '#2E7D32' },
  title: { fontSize: 22, fontWeight: '600', marginTop: 5 },
  content: { padding: 20 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#333' },
  desc: { fontSize: 16, color: '#555', lineHeight: 24 },
  detail: { fontSize: 16, color: '#666', marginBottom: 5 },
  actions: { marginTop: 20 },
  mapButton: { flexDirection: 'row', backgroundColor: '#4285F4', padding: 15, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  mapButtonText: { color: '#fff', fontWeight: 'bold', marginLeft: 10 },
  contactButton: { flexDirection: 'row', backgroundColor: '#2E7D32', padding: 15, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  contactButtonText: { color: '#fff', fontWeight: 'bold', marginLeft: 10 },
  reportButton: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 10, marginTop: 20 },
  reportButtonText: { color: '#666', marginLeft: 5 }
});