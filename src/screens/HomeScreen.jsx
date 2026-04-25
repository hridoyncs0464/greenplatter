import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Image, TouchableOpacity, FlatList } from 'react-native';
import useAxios from '../hooks/useAxios';
import { IMAGE_URL } from '../config';

const HomeScreen = ({ navigation }) => {
  const [dishes, setDishes] = useState([]);
  const [categories, setCategories] = useState([]);
  const axios = useAxios();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [dishesRes, categoriesRes] = await Promise.all([
        axios.get('/dishes'),
        axios.get('/categories'),
      ]);
      setDishes(dishesRes.data);
      setCategories(categoriesRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const renderDish = ({ item }) => (
    <TouchableOpacity style={styles.dishCard}>
      <Image source={{ uri: `${IMAGE_URL}/${item.image}` }} style={styles.dishImage} />
      <View style={styles.dishInfo}>
        <Text style={styles.dishName}>{item.name}</Text>
        <Text style={styles.dishPrice}>${item.price}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>GreenPlatter</Text>
        <Text style={styles.subtitle}>Fresh & Delicious</Text>
      </View>

      <Text style={styles.sectionTitle}>Categories</Text>
      <FlatList
        horizontal
        data={categories}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.categoryCard}>
            <Text style={styles.categoryText}>{item.name}</Text>
          </TouchableOpacity>
        )}
        keyExtractor={(item) => item._id}
        showsHorizontalScrollIndicator={false}
      />

      <Text style={styles.sectionTitle}>Signature Dishes</Text>
      <FlatList
        data={dishes.slice(0, 6)}
        renderItem={renderDish}
        keyExtractor={(item) => item._id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  header: { alignItems: 'center', marginBottom: 24, marginTop: 40 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#2E7D32' },
  subtitle: { fontSize: 16, color: '#666', marginTop: 4 },
  sectionTitle: { fontSize: 20, fontWeight: '600', marginBottom: 12, marginTop: 20 },
  categoryCard: { backgroundColor: '#E8F5E9', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 20, marginRight: 12 },
  categoryText: { color: '#2E7D32', fontWeight: '500' },
  dishCard: { flex: 1, margin: 8, backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden', elevation: 2 },
  dishImage: { width: '100%', height: 120, backgroundColor: '#eee' },
  dishInfo: { padding: 12 },
  dishName: { fontSize: 16, fontWeight: '600' },
  dishPrice: { color: '#2E7D32', fontWeight: 'bold', marginTop: 4 },
});

export default HomeScreen;