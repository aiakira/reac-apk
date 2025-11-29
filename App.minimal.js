import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Hello Smart Air Monitoring!</Text>
      <Text style={styles.subtext}>If you see this, the app is working!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a',
  },
  text: {
    fontSize: 24,
    color: '#f1f5f9',
    fontWeight: 'bold',
    marginBottom: 16,
  },
  subtext: {
    fontSize: 16,
    color: '#94a3b8',
  },
});
