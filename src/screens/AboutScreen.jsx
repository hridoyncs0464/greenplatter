import React from 'react';
import { View, Text, ScrollView, StyleSheet, Image } from 'react-native';

const AboutScreen = () => {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>About GreenPlatter</Text>
      <Text style={styles.subtitle}>Fresh & Delicious</Text>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Our Story</Text>
        <Text style={styles.text}>
          GreenPlatter started with a simple mission: to serve fresh, delicious food made with the finest ingredients. 
          Our chef team crafts each dish with passion and precision to deliver an unforgettable dining experience.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Our Mission</Text>
        <Text style={styles.text}>
          We strive to provide exceptional food quality while maintaining sustainable practices. 
          From farm-fresh vegetables to premium proteins, every ingredient is carefully selected.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Why Choose Us</Text>
        <Text style={styles.text}>
          - Fresh, locally-sourced ingredients{"\n"}
          - Expert chefs with years of experience{"\n"}
          - Warm and welcoming atmosphere{"\n"}
          -Excellent customer service{"\n"}
          - Competitive pricing
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contact</Text>
        <Text style={styles.text}>
          Address: 123 Food Street, Culinary City{"\n"}
          Phone: (555) 123-4567{"\n"}
          Email: info@greenplatter.com
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 24 },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', color: '#2E7D32', marginTop: 40 },
  subtitle: { fontSize: 16, color: '#666', textAlign: 'center', marginBottom: 32 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 20, fontWeight: '600', marginBottom: 12 },
  text: { fontSize: 16, lineHeight: 24, color: '#444' },
});

export default AboutScreen;