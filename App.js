import 'react-native-gesture-handler';
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider } from './contexts/AuthContext';
import LoginScreen from './Screens/LoginScreen';
import RegisterScreen from './Screens/RegisterScreen';
import HomeScreen from './Screens/HomeScreen';
import AddScreen from './Screens/AddScreen';
import ProfileScreen from './Screens/ProfileScreen';
import DetailScreen from './Screens/DetailScreen';
import MessagesScreen from './Screens/MessagesScreen';
import ChatScreen from './Screens/ChatScreen';

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('App Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaProvider>
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5', padding: 20 }}>
            <Text style={{ fontSize: 18, color: '#666', textAlign: 'center', marginBottom: 20 }}>
              Something went wrong. Please refresh the page.
            </Text>
            <TouchableOpacity 
              style={{ backgroundColor: '#2E7D32', padding: 12, borderRadius: 8 }}
              onPress={() => window.location.reload()}
            >
              <Text style={{ color: '#fff', fontSize: 16 }}>Refresh Page</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaProvider>
      );
    }

    return this.props.children;
  }
}

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Bottom Tab Navigator Setup
function BottomTabNavigator() {
  const iconMap = {
    Home: ['home', 'home-outline'],
    Add: ['add-circle', 'add-circle-outline'],
    Messages: ['chatbubbles', 'chatbubbles-outline'],
    Profile: ['person', 'person-outline'],
  };

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, size, color }) => {
          const iconName = iconMap[route.name]?.[focused ? 0 : 1] || 'help-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        headerShown: false,
        tabBarActiveTintColor: '#2E7D32', // Roomie Green
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Add" component={AddScreen} />
      <Tab.Screen name="Messages" component={MessagesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// Main App Wrapper
export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SafeAreaProvider>
          <NavigationContainer>
            <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
              {/* 1. Auth Stack */}
              <Stack.Screen name="Login" component={LoginScreen} />
              <Stack.Screen name="Register" component={RegisterScreen} />

              {/* 2. Main App Tab Stack */}
              <Stack.Screen name="MainTabs" component={BottomTabNavigator} />

              {/* 3. Property Detail Screen (Added to Stack for navigation from Home) */}
              <Stack.Screen 
                name="Details" 
                component={DetailScreen} 
                options={{ 
                  headerShown: true, 
                  title: 'Property Details',
                  headerTintColor: '#2E7D32' 
                }} 
              />

              {/* 4. Messages Screens */}
              <Stack.Screen 
                name="Messages" 
                component={MessagesScreen} 
                options={{ 
                  headerShown: true, 
                  title: 'Messages',
                  headerTintColor: '#2E7D32' 
                }} 
              />
              <Stack.Screen 
                name="Chat" 
                component={ChatScreen} 
                options={{ headerShown: false }} 
              />
            </Stack.Navigator>
          </NavigationContainer>
        </SafeAreaProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}