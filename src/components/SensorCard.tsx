import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SensorCardProps } from '../types';
import { COLORS, getMetricColor } from '../utils/colorUtils';

const SensorCard: React.FC<SensorCardProps> = ({
  title,
  value,
  unit,
  status,
  icon,
  trend,
}) => {
  const statusColor = status === 'good' ? COLORS.STATUS_ACTIVE :
                     status === 'warning' ? COLORS.STATUS_WARNING :
                     COLORS.STATUS_ERROR;

  const displayValue = value !== null ? value.toFixed(1) : '--';

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {trend && (
          <Text style={[styles.trend, { color: statusColor }]}>
            {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
          </Text>
        )}
      </View>
      
      <View style={styles.valueContainer}>
        <Text style={[styles.value, { color: statusColor }]}>
          {displayValue}
        </Text>
        <Text style={styles.unit}>{unit}</Text>
      </View>

      {status === 'warning' && (
        <View style={styles.warningBadge}>
          <Text style={styles.warningText}>⚠ Warning</Text>
        </View>
      )}
      {status === 'danger' && (
        <View style={styles.dangerBadge}>
          <Text style={styles.dangerText}>⚠ Danger</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.CARD_BACKGROUND,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.CARD_BORDER,
    shadowColor: COLORS.CARD_SHADOW,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    fontWeight: '500',
  },
  trend: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  value: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
  },
  unit: {
    fontSize: 16,
    color: COLORS.TEXT_SECONDARY,
    marginLeft: 4,
  },
  warningBadge: {
    marginTop: 8,
    backgroundColor: COLORS.STATUS_WARNING + '20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  warningText: {
    color: COLORS.STATUS_WARNING,
    fontSize: 12,
    fontWeight: '600',
  },
  dangerBadge: {
    marginTop: 8,
    backgroundColor: COLORS.STATUS_ERROR + '20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  dangerText: {
    color: COLORS.STATUS_ERROR,
    fontSize: 12,
    fontWeight: '600',
  },
});

export default SensorCard;
