import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { useAuth } from '../contexts/AuthContext';

export default function RegisterScreen({ navigation }) {
  const { register } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    role: 'Student'
  });
  const [loading, setLoading] = useState(false);

  const updateFormData = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleRegister = async () => {
    const { name, email, phoneNumber, password, confirmPassword, role } = formData;

    // Validation
    if (!name || !password || !confirmPassword) {
      Alert.alert('Validation Error', 'Please fill in all required fields');
      return;
    }

    if (role === 'Student' && !email) {
      Alert.alert('Validation Error', 'Email is required for students');
      return;
    }

    if (role === 'Landlord' && !phoneNumber) {
      Alert.alert('Validation Error', 'Phone number is required for landlords');
      return;
    }

    if (role === 'Student' && !email.toLowerCase().endsWith('@unbc.ca')) {
      Alert.alert('Validation Error', 'Students must use @unbc.ca email');
      return;
    }

    if (role === 'Landlord' && (isNaN(phoneNumber) || phoneNumber.length < 10)) {
      Alert.alert('Validation Error', 'Enter a valid 10-digit phone number');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Validation Error', 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Validation Error', 'Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const userData = {
        Name: name,
        Email: role === 'Student' ? email : null,
        PhoneNumber: role === 'Landlord' ? phoneNumber : null,
        Password: password,
        Role: role
      };

      const result = await register(userData);
      if (result.success) {
        navigation.replace('MainTabs');
      } else {
        Alert.alert('Registration Failed', result.error);
      }
    } catch (error) {
      Alert.alert('Registration Failed', 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Create Account</Text>

        <View style={styles.tabContainer}>
          {['Student', 'Landlord'].map((r) => (
            <TouchableOpacity
              key={r}
              style={[styles.tab, formData.role === r && styles.activeTab]}
              onPress={() => updateFormData('role', r)}
            >
              <Text style={formData.role === r ? styles.activeTabText : styles.tabText}>{r}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={styles.input}
          placeholder="Full Name"
          value={formData.name}
          onChangeText={(value) => updateFormData('name', value)}
        />

        {formData.role === 'Student' && (
          <TextInput
            style={styles.input}
            placeholder="Email (@unbc.ca)"
            value={formData.email}
            onChangeText={(value) => updateFormData('email', value)}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        )}

        {formData.role === 'Landlord' && (
          <TextInput
            style={styles.input}
            placeholder="Phone Number"
            value={formData.phoneNumber}
            onChangeText={(value) => updateFormData('phoneNumber', value)}
            keyboardType="phone-pad"
          />
        )}

        <TextInput
          style={styles.input}
          placeholder="Password"
          value={formData.password}
          onChangeText={(value) => updateFormData('password', value)}
          secureTextEntry
        />

        <TextInput
          style={styles.input}
          placeholder="Confirm Password"
          value={formData.confirmPassword}
          onChangeText={(value) => updateFormData('confirmPassword', value)}
          secureTextEntry
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleRegister}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Create Account</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.loginText}>Already have an account? Sign In</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 30, paddingTop: 60 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#2E7D32', textAlign: 'center', marginBottom: 30 },
  tabContainer: { flexDirection: 'row', backgroundColor: '#f0f0f0', borderRadius: 10, padding: 5, marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  activeTab: { backgroundColor: '#2E7D32' },
  tabText: { color: '#666', fontWeight: 'bold' },
  activeTabText: { color: '#fff', fontWeight: 'bold' },
  input: { height: 55, borderWidth: 1, borderColor: '#ddd', borderRadius: 10, paddingHorizontal: 15, marginBottom: 15 },
  button: { backgroundColor: '#2E7D32', height: 55, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginTop: 10, marginBottom: 20 },
  buttonDisabled: { backgroundColor: '#ccc' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  loginText: { color: '#2E7D32', textAlign: 'center', fontSize: 16 }
});