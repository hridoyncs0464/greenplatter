import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, Image, TouchableOpacity, TextInput } from 'react-native';
import useAxios from '../hooks/useAxios';
import { useCart } from '../hooks/useCart';
import { IMAGE_URL } from '../config';

const MenuScreen = () => {
  const [dishes, setDishes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const axios = useAxios();
  const { addToCart } = useCart();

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
      setCategories([{ _id: 'All', name: 'All' }, ...categoriesRes.data]);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const filteredDishes = dishes.filter((dish) => {
    const matchesCategory = selectedCategory === 'All' || dish.category === selectedCategory;
    const matchesSearch = dish.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const renderDish = ({ item }) => (
    <View style={styles.dishCard}>
      <Image source={{ uri: `${IMAGE_URL}/${item.image}` }} style={styles.dishImage} />
      <View style={styles.dishInfo}>
        <Text style={styles.dishName} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.dishPrice}>${item.price}</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => addToCart(item)}>
          <Text style={styles.addButtonText}>Add to Cart</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Search dishes..."
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      <FlatList
        horizontal
        data={categories}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.categoryChip, selectedCategory === item._id && styles.categoryChipActive]}
            onPress={() => setSelectedCategory(item._id)}
          >
            <Text style={[styles.categoryText, selectedCategory === item._id && styles.categoryTextActive]}>
              {item.name}
            </Text>
          </TouchableOpacity>
        )}
        keyExtractor={(item) => item._id}
        showsHorizontalScrollIndicator={false}
      />

      <FlatList
        data={filteredDishes}
        renderItem={renderDish}
        keyExtractor={(item) => item._id}
        numColumns={2}
        contentContainerStyle={styles.listContainer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  searchInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 12, padding: 12, marginBottom: 16 },
  categoryChip: { backgroundColor: '#f0f0f0', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 8 },
  categoryChipActive: { backgroundColor: '#2E7D32' },
  categoryText: { color: '#333' },
  categoryTextActive: { color: '#fff' },
  listContainer: { paddingBottom: 100 },
  dishCard: { flex: 1, margin: 8, backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden', elevation: 2 },
  dishImage: { width: '100%', height: 120, backgroundColor: '#eee' },
  dishInfo: { padding: 12 },
  dishName: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  dishPrice: { color: '#2E7D32', fontWeight: 'bold', marginBottom: 8 },
  addButton: { backgroundColor: '#2E7D32', paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  addButtonText: { color: '#fff', fontWeight: '600', fontSize: 12 },
});

export default MenuScreen;