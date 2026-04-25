import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import useAxios from '../hooks/useAxios';
import { useAuth } from '../hooks/useAuth';

const WaiterDashboardScreen = () => {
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

  const renderOrder = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Order #{item.orderId}</Text>
      <Text>Status: {item.status}</Text>
      <Text>Total: ${item.totalAmount}</Text>
    </View>
  );

  const renderReservation = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Reservation</Text>
      <Text>Name: {item.name}</Text>
      <Text>Guests: {item.guests}</Text>
      <Text>Time: {new Date(item.date).toLocaleString()}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Waiter Dashboard</Text>
        <TouchableOpacity onPress={logout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Orders Ready</Text>
      <FlatList
        data={orders.filter((o) => o.status === 'ready')}
        renderItem={renderOrder}
        keyExtractor={(item) => item._id}
        style={styles.list}
      />

      <Text style={styles.sectionTitle}>Today's Reservations</Text>
      <FlatList
        data={reservations}
        renderItem={renderReservation}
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
  sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 12, marginTop: 16 },
  list: { flex: 1 },
  card: { backgroundColor: '#f5f5f5', padding: 16, borderRadius: 12, marginBottom: 8 },
  cardTitle: { fontWeight: '600', marginBottom: 4 },
});

export default WaiterDashboardScreen;