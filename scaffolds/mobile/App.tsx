import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Shield } from 'lucide-react-native';

export default function App() {
  return (
    <View style={styles.container}>
      <Shield size={64} color="#10b981" />
      <Text style={styles.title}>Turtlee.Ai Mobile</Text>
      <Text style={styles.subtitle}>Background Protection Active</Text>
      
      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Scan Gallery</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 20,
  },
  subtitle: {
    color: '#10b981',
    fontSize: 14,
    marginTop: 8,
  },
  button: {
    backgroundColor: '#10b981',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 40,
  },
  buttonText: {
    color: 'black',
    fontWeight: 'bold',
  }
});
