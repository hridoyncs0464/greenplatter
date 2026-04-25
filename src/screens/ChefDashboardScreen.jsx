import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import useAxios from '../hooks/useAxios';
import { useAuth } from '../hooks/useAuth';

const ChefDashboardScreen = () => {
  const [orders, setOrders] = useState([]);
  const axios = useAxios();
  const { logout } = useAuth();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get('/orders');
      setOrders(response.data.filter((o) => o.status !== 'completed'));
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await axios.patch(`/orders/${orderId}`, { status });
      fetchOrders();
    } catch (error) {
      Alert.alert('Error', 'Failed to update order status');
    }
  };

  const renderOrder = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Order #{item.orderId}</Text>
      <Text style={styles.status}>Status: {item.status}</Text>
      <View style={styles.itemsContainer}>
        {item.items?.map((orderItem, index) => (
          <Text key={index} style={styles.itemText}>
            {orderItem.quantity}x {orderItem.dish?.name || 'Item'}
          </Text>
        ))}
      </View>
      <TouchableOpacity style={styles.actionButton} onPress={() => updateOrderStatus(item._id, 'ready')}>
        <Text style={styles.actionButtonText}>Mark as Ready</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Chef Dashboard</Text>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Pending Orders</Text>
      <FlatList
        data={orders}
        renderItem={renderOrder}
        keyExtractor={(item) => item._id}
        ListEmptyComponent={<Text style={styles.emptyText}>No pending orders</Text>}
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
  card: { backgroundColor: '#f5f5f5', padding: 16, borderRadius: 12, marginBottom: 12 },
  cardTitle: { fontWeight: '600', fontSize: 18, marginBottom: 4 },
  status: { color: '#ff9800', fontWeight: '600', marginBottom: 8 },
  itemsContainer: { marginBottom: 12 },
  itemText: { fontSize: 14, marginBottom: 2 },
  actionButton: { backgroundColor: '#4caf50', paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
  actionButtonText: { color: '#fff', fontWeight: 'bold' },
  emptyText: { textAlign: 'center', color: '#666', marginTop: 40 },
});

export default ChefDashboardScreen;