import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';

const Navbar = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => navigation.navigate('Home')}>
        <Text style={styles.logo}>GreenPlatter</Text>
      </TouchableOpacity>

      <View style={styles.rightIcons}>
        {!user ? (
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.linkText}>Login</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={logout}>
            <Text style={styles.linkText}>Logout</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={() => navigation.navigate('Cart')} style={styles.cartIcon}>
          <Text style={styles.cartText}>Cart {cartCount > 0 && `(${cartCount})`}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  logo: { fontSize: 20, fontWeight: 'bold', color: '#2E7D32' },
  rightIcons: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  linkText: { color: '#2E7D32', fontWeight: '600' },
  cartIcon: { paddingLeft: 12 },
  cartText: { fontWeight: '600', color: '#333' },
});

export default Navbar;