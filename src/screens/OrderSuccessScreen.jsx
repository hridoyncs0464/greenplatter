import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const OrderSuccessScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Order Placed!</Text>
      <Text style={styles.message}>Your order has been placed successfully.</Text>
      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Orders')}>
        <Text style={styles.buttonText}>View My Orders</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('Home')}>
        <Text style={styles.secondaryButtonText}>Back to Home</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#4caf50', marginBottom: 16 },
  message: { fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 32 },
  button: { backgroundColor: '#2E7D32', paddingVertical: 16, paddingHorizontal: 48, borderRadius: 12, marginBottom: 16 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  secondaryButton: { borderWidth: 2, borderColor: '#2E7D32', paddingVertical: 14, paddingHorizontal: 46, borderRadius: 12 },
  secondaryButtonText: { color: '#2E7D32', fontSize: 18, fontWeight: 'bold' },
});

export default OrderSuccessScreen;