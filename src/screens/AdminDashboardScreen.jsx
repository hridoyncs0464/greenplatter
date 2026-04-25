import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import useAxios from '../hooks/useAxios';
import { useAuth } from '../hooks/useAuth';

const AdminDashboardScreen = () => {
  const [orders, setOrders] = useState([]);
  const [reservations, setReservations] = useState([]);
  const axios = useAxios();
  const { logout } = useAuth();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersRes, reservationsRes] = await Promise.all([
        axios.get('/orders'),
        axios.get('/reservations'),
      ]);
      setOrders(ordersRes.data);
      setReservations(reservationsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await axios.patch(`/orders/${orderId}`, { status });
      fetchData();
    } catch (error) {
      Alert.alert('Error', 'Failed to update order status');
    }
  };

  const renderOrder = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Order #{item.orderId}</Text>
      <Text>Status: {item.status}</Text>
      <Text>Total: ${item.totalAmount}</Text>
      <View style={styles.buttonRow}>
        <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#ff9800' }]} onPress={() => updateOrderStatus(item._id, 'processing')}>
          <Text style={styles.actionButtonText}>Process</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#4caf50' }]} onPress={() => updateOrderStatus(item._id, 'completed')}>
          <Text style={styles.actionButtonText}>Complete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Admin Dashboard</Text>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Recent Orders</Text>
      <FlatList
        data={orders.slice(0, 10)}
        renderItem={renderOrder}
        keyExtractor={(item) => item._id}
        style={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 40, marginBottom: 16 },
  title: { fontSize: 24, fontWeight: 'bold' },
  logoutText: { color: '#f44336', fontWeight: '600' },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
  list: { flex: 1 },
  card: { backgroundColor: '#f5f5f5', padding: 16, borderRadius: 12, marginBottom: 12 },
  cardTitle: { fontWeight: '600', marginBottom: 4 },
  buttonRow: { flexDirection: 'row', marginTop: 12, gap: 8 },
  actionButton: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  actionButtonText: { color: '#fff', fontWeight: '600', fontSize: 12 },
});

export default AdminDashboardScreen;