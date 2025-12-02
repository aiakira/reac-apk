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
  const statusColor = status === 'unknown' ? '#94a3b8' :
                     status === 'good' ? COLORS.STATUS_ACTIVE :
                     status === 'warning' ? COLORS.STATUS_WARNING :
                     COLORS.STATUS_ERROR;

  const displayValue = value !== null ? value.toFixed(1) : '--';
  const cardOpacity = status === 'unknown' ? 0.6 : 1;

  return (
    <View style={[styles.card, { opacity: cardOpacity }]}>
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

      {status === 'unknown' && (
        <View style={styles.unknownBadge}>
          <Text style={styles.unknownText}>⚪ No Data</Text>
        </View>
      )}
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
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    shadowColor: 'rgba(139, 92, 246, 0.3)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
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
  unknownBadge: {
    marginTop: 8,
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  unknownText: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '600',
  },
});

export default SensorCard;
