import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { StatusBadgeProps } from '../types';
import { COLORS, getStatusColor } from '../utils/colorUtils';

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, text }) => {
  const color = getStatusColor(status);

  return (
    <View style={[styles.badge, { backgroundColor: color + '20', borderColor: color }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[styles.text, { color }]}>{text}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    backgroundColor: COLORS.GLASS_LIGHT,
    shadowColor: COLORS.CARD_SHADOW,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  text: {
    fontSize: 14,
    fontWeight: '700',
  },
});

export default StatusBadge;
