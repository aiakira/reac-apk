import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { LoadingViewProps } from '../types';
import { COLORS } from '../utils/colorUtils';

const LoadingView: React.FC<LoadingViewProps> = ({ message }) => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={COLORS.PRIMARY} />
      {message && <Text style={styles.message}>{message}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  message: {
    marginTop: 16,
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
  },
});

export default LoadingView;
