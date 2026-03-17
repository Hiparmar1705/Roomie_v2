import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import apiService from '../contexts/apiService';
import * as ImagePicker from 'expo-image-picker';

export default function AddScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    housingType: 'Shared',
    locationLink: '',
  });

  const housingTypes = ['Shared', 'Private Room', 'Full Suite'];

  const validateForm = () => {
    if (!formData.title.trim()) {
      Alert.alert('Error', 'Title is required');
      return false;
    }
    if (!formData.description.trim()) {
      Alert.alert('Error', 'Description is required');
      return false;
    }
    if (!formData.price || isNaN(formData.price) || parseFloat(formData.price) <= 0) {
      Alert.alert('Error', 'Please enter a valid price');
      return false;
    }
    if (images.length === 0) {
      Alert.alert('Error', 'Please add at least one image');
      return false;
    }
    return true;
  };

  const pickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (permissionResult.granted === false) {
        Alert.alert('Permission required', 'Permission to access camera roll is required!');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        if (images.length >= 5) {
          Alert.alert('Limit reached', 'You can only add up to 5 images');
          return;
        }
        setImages(prev => [...prev, result.assets[0]]);
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const takePhoto = async () => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      if (permissionResult.granted === false) {
        Alert.alert('Permission required', 'Permission to access camera is required!');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        if (images.length >= 5) {
          Alert.alert('Limit reached', 'You can only add up to 5 images');
          return;
        }
        setImages(prev => [...prev, result.assets[0]]);
      }
    } catch (error) {
      console.error('Camera error:', error);
      Alert.alert('Error', 'Failed to take photo');
    }
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    if (user?.Role !== 'Landlord') {
      Alert.alert('Error', 'Only landlords can create listings');
      return;
    }

    setLoading(true);
    try {
      // Create FormData for multipart upload
      const formData = new FormData();

      // Add text fields
      formData.append('Title', formData.title.trim());
      formData.append('Description', formData.description.trim());
      formData.append('Price', parseFloat(formData.price).toString());
      formData.append('HousingType', formData.housingType);
      if (formData.locationLink.trim()) {
        formData.append('LocationLink', formData.locationLink.trim());
      }

      // Add images
      images.forEach((image, index) => {
        const imageUri = image.uri;
        const filename = imageUri.split('/').pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image`;

        formData.append('images', {
          uri: imageUri,
          name: filename,
          type: type,
        });
      });

      // Use fetch directly for FormData
      const token = await apiService.getToken();
      const response = await fetch(`${apiService.baseURL}/properties`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          // Don't set Content-Type, let fetch set it with boundary
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create listing');
      }

      const result = await response.json();

      Alert.alert(
        'Success',
        'Room listing created successfully!',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );

      // Reset form
      setFormData({
        title: '',
        description: '',
        price: '',
        housingType: 'Shared',
        locationLink: '',
      });
      setImages([]);

    } catch (error) {
      console.error('Create listing error:', error);
      Alert.alert('Error', error.message || 'Failed to create listing. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.title}>Post a Room</Text>

        <View style={styles.form}>
          <Text style={styles.label}>Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Cozy Room near UNBC"
            value={formData.title}
            onChangeText={(value) => setFormData(prev => ({ ...prev, title: value }))}
          />

          <Text style={styles.label}>Description *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe your room, amenities, rules, etc."
            value={formData.description}
            onChangeText={(value) => setFormData(prev => ({ ...prev, description: value }))}
            multiline
            numberOfLines={4}
          />

          <Text style={styles.label}>Price per Month *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., 650"
            value={formData.price}
            onChangeText={(value) => setFormData(prev => ({ ...prev, price: value }))}
            keyboardType="numeric"
          />

          <Text style={styles.label}>Housing Type *</Text>
          <View style={styles.buttonGroup}>
            {housingTypes.map((type) => (
              <TouchableOpacity
                key={type}
                style={[styles.typeButton, formData.housingType === type && styles.typeButtonActive]}
                onPress={() => setFormData(prev => ({ ...prev, housingType: type }))}
              >
                <Text style={[styles.typeButtonText, formData.housingType === type && styles.typeButtonTextActive]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Location Link (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="Google Maps link or address"
            value={formData.locationLink}
            onChangeText={(value) => setFormData(prev => ({ ...prev, locationLink: value }))}
          />

          <Text style={styles.label}>Photos *</Text>
          <Text style={styles.photoHint}>Add up to 5 photos of your room</Text>

          <View style={styles.imageContainer}>
            {images.map((image, index) => (
              <View key={index} style={styles.imageWrapper}>
                <Image source={{ uri: image.uri }} style={styles.image} />
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removeImage(index)}
                >
                  <Text style={styles.removeButtonText}>×</Text>
                </TouchableOpacity>
              </View>
            ))}

            {images.length < 5 && (
              <View style={styles.addImageContainer}>
                <TouchableOpacity style={styles.addImageButton} onPress={pickImage}>
                  <Text style={styles.addImageText}>📷 Gallery</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.addImageButton} onPress={takePhoto}>
                  <Text style={styles.addImageText}>📷 Camera</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <TouchableOpacity
            style={[styles.submitButton, loading && styles.disabledButton]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Create Listing</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  scrollContainer: { padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#333' },
  form: { backgroundColor: '#fff', padding: 20, borderRadius: 10 },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8, color: '#333' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 16 },
  textArea: { height: 100, textAlignVertical: 'top' },
  buttonGroup: { flexDirection: 'row', marginBottom: 16, gap: 10 },
  typeButton: { flex: 1, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', alignItems: 'center' },
  typeButtonActive: { backgroundColor: '#2E7D32', borderColor: '#2E7D32' },
  typeButtonText: { fontSize: 14, color: '#666' },
  typeButtonTextActive: { color: '#fff', fontWeight: '600' },
  submitButton: { backgroundColor: '#1976D2', padding: 16, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  disabledButton: { backgroundColor: '#ccc' },
  submitButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  photoHint: { fontSize: 14, color: '#666', marginBottom: 12 },
  imageContainer: { marginBottom: 20 },
  imageWrapper: { position: 'relative', marginBottom: 10 },
  image: { width: '100%', height: 200, borderRadius: 8 },
  removeButton: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(0,0,0,0.7)', width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  removeButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  addImageContainer: { flexDirection: 'row', gap: 10 },
  addImageButton: { flex: 1, borderWidth: 2, borderColor: '#ddd', borderStyle: 'dashed', borderRadius: 8, padding: 20, alignItems: 'center', justifyContent: 'center' },
  addImageText: { fontSize: 16, color: '#666' },
});
