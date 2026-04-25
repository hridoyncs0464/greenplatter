import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import useAxios from '../hooks/useAxios';
import { useAuth } from '../hooks/useAuth';

const MyReservationsScreen = () => {
  const [reservations, setReservations] = useState([]);
  const axios = useAxios();
  const { user } = useAuth();

  useEffect(() => {
    if (user) fetchReservations();
  }, [user]);

  const fetchReservations = async () => {
    try {
      const response = await axios.get('/reservations/my');
      setReservations(response.data);
    } catch (error) {
      console.error('Error fetching reservations:', error);
    }
  };

  const renderReservation = ({ item }) => (
    <View style={styles.reservationCard}>
      <Text style={styles.reservationDate}>
        {new Date(item.date).toLocaleDateString()} - {new Date(item.date).toLocaleTimeString()}
      </Text>
      <Text style={styles.reservationDetails}>Guests: {item.guests}</Text>
      <Text style={[styles.status, item.status === 'confirmed' && styles.statusConfirmed]}>
        {item.status}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Reservations</Text>
      <FlatList
        data={reservations}
        renderItem={renderReservation}
        keyExtractor={(item) => item._id}
        ListEmptyComponent={<Text style={styles.emptyText}>No reservations found</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 24 },
  reservationCard: { backgroundColor: '#f5f5f5', padding: 16, borderRadius: 12, marginBottom: 12 },
  reservationDate: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  reservationDetails: { color: '#666', marginBottom: 4 },
  status: { color: '#ff9800', fontWeight: 'bold' },
  statusConfirmed: { color: '#4caf50' },
  emptyText: { textAlign: 'center', color: '#666', marginTop: 40 },
});

export default MyReservationsScreen;