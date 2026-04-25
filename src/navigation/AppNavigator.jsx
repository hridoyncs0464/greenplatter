import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View } from 'react-native';

import HomeScreen from '../screens/HomeScreen';
import MenuScreen from '../screens/MenuScreen';
import CartScreen from '../screens/CartScreen';
import UserLoginScreen from '../screens/UserLoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ReservationsScreen from '../screens/ReservationsScreen';
import MyReservationsScreen from '../screens/MyReservationsScreen';
import OrdersScreen from '../screens/OrdersScreen';
import OrderSuccessScreen from '../screens/OrderSuccessScreen';
import AboutScreen from '../screens/AboutScreen';
import AdminLoginScreen from '../screens/AdminLoginScreen';
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import ChefDashboardScreen from '../screens/ChefDashboardScreen';
import WaiterDashboardScreen from '../screens/WaiterDashboardScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TabNavigator = () => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: '#2E7D32',
      tabBarInactiveTintColor: '#666',
      tabBarStyle: { paddingBottom: 8, paddingTop: 8, height: 60 },
    }}
  >
    <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: 'Home' }} />
    <Tab.Screen name="Menu" component={MenuScreen} options={{ tabBarLabel: 'Menu' }} />
    <Tab.Screen name="Cart" component={CartScreen} options={{ tabBarLabel: 'Cart' }} />
    <Tab.Screen name="About" component={AboutScreen} options={{ tabBarLabel: 'About' }} />
  </Tab.Navigator>
);

const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={UserLoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
);

const AppNavigator = ({ user, loading }) => {
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <>
            <Stack.Screen name="Auth" component={AuthStack} />
            <Stack.Screen name="Main" component={TabNavigator} />
            <Stack.Screen name="Reservations" component={ReservationsScreen} />
            <Stack.Screen name="MyReservations" component={MyReservationsScreen} />
            <Stack.Screen name="Orders" component={OrdersScreen} />
            <Stack.Screen name="OrderSuccess" component={OrderSuccessScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Main" component={TabNavigator} />
            <Stack.Screen name="Reservations" component={ReservationsScreen} />
            <Stack.Screen name="MyReservations" component={MyReservationsScreen} />
            <Stack.Screen name="Orders" component={OrdersScreen} />
            <Stack.Screen name="OrderSuccess" component={OrderSuccessScreen} />
            <Stack.Screen name="AdminLogin" component={AdminLoginScreen} />
            <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
            <Stack.Screen name="ChefDashboard" component={ChefDashboardScreen} />
            <Stack.Screen name="WaiterDashboard" component={WaiterDashboardScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;