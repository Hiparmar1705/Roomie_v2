import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TextInput, Image, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../contexts/apiService';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [filteredListings, setFilteredListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    housingType: '',
    minPrice: '',
    maxPrice: '',
  });

  useEffect(() => {
    fetchListings();
  }, []);

  useEffect(() => {
    filterListings();
  }, [listings, search, filters]);

  const fetchListings = async () => {
    try {
      const response = await apiService.getListings();
      setListings(response.listings || []);
    } catch (error) {
      console.error('Failed to fetch listings:', error);
      Alert.alert('Error', 'Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  const filterListings = () => {
    let filtered = listings;

    // Text search
    if (search) {
      filtered = filtered.filter(listing =>
        listing.title.toLowerCase().includes(search.toLowerCase()) ||
        listing.description.toLowerCase().includes(search.toLowerCase()) ||
        listing.locationlink.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Housing type filter
    if (filters.housingType) {
      filtered = filtered.filter(listing => listing.housingtype === filters.housingType);
    }

    // Price filters
    if (filters.minPrice) {
      filtered = filtered.filter(listing => parseFloat(listing.price) >= parseFloat(filters.minPrice));
    }
    if (filters.maxPrice) {
      filtered = filtered.filter(listing => parseFloat(listing.price) <= parseFloat(filters.maxPrice));
    }

    setFilteredListings(filtered);
  };

  const renderListing = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('Details', { listing: item })}
    >
      {item.images && item.images.length > 0 ? (
        <Image source={{ uri: `http://localhost:3000${item.images[0]}` }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholderImage]}>
          <Ionicons name="home" size={40} color="#ccc" />
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.price}>${item.price}/month</Text>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.type}>{item.housingtype}</Text>
        <Text style={styles.location}>{item.locationlink.replace('https://maps.google.com/?q=', '').replace(/\+/g, ' ')}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#2E7D32" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Find a Room</Text>
        <TextInput
          style={styles.searchBar}
          placeholder="Search by title, description, or location..."
          value={search}
          onChangeText={setSearch}
        />

        {/* Filter options */}
        <View style={styles.filters}>
          <TextInput
            style={styles.filterInput}
            placeholder="Housing Type"
            value={filters.housingType}
            onChangeText={(value) => setFilters(prev => ({ ...prev, housingType: value }))}
          />
          <TextInput
            style={styles.filterInput}
            placeholder="Min Price"
            value={filters.minPrice}
            onChangeText={(value) => setFilters(prev => ({ ...prev, minPrice: value }))}
            keyboardType="numeric"
          />
          <TextInput
            style={styles.filterInput}
            placeholder="Max Price"
            value={filters.maxPrice}
            onChangeText={(value) => setFilters(prev => ({ ...prev, maxPrice: value }))}
            keyboardType="numeric"
          />
        </View>
      </View>

      <FlatList
        data={filteredListings}
        keyExtractor={item => item.listingid}
        renderItem={renderListing}
        contentContainerStyle={{ padding: 15 }}
        ListEmptyComponent={<Text style={styles.emptyText}>No listings found.</Text>}
        refreshing={loading}
        onRefresh={fetchListings}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: { padding: 20, backgroundColor: '#fff' },
  headerTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 15 },
  searchBar: { height: 45, backgroundColor: '#f1f1f1', borderRadius: 10, paddingHorizontal: 15, marginBottom: 10 },
  filters: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  filterInput: { flex: 1, height: 35, backgroundColor: '#f1f1f1', borderRadius: 8, paddingHorizontal: 10, marginHorizontal: 2 },
  card: { backgroundColor: '#fff', borderRadius: 15, marginBottom: 20, elevation: 3, overflow: 'hidden' },
  image: { width: '100%', height: 180 },
  placeholderImage: { backgroundColor: '#f5f5f5', justifyContent: 'center', alignItems: 'center' },
  info: { padding: 15 },
  price: { fontSize: 20, fontWeight: 'bold', color: '#2E7D32' },
  title: { fontSize: 16, color: '#333', marginTop: 5 },
  type: { fontSize: 14, color: '#888', marginTop: 3 },
  location: { fontSize: 12, color: '#666', marginTop: 2 },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#999' }
});