import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import LoadingView from '../components/LoadingView';
import ErrorView from '../components/ErrorView';
import { SensorReading } from '../types';
import supabaseService from '../services/supabaseService';
import { COLORS } from '../utils/colorUtils';
import { formatTimestamp } from '../utils/dateUtils';

const Alerts: React.FC = () => {
  const [recentData, setRecentData] = useState<SensorReading[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Fetch recent data and check for alerts
  const fetchAlerts = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
    }
    setError(null);

    try {
      // Get last 24 hours of data
      const data = await supabaseService.getHistoryByTimeRange(24);
      setRecentData(data);
    } catch (err: any) {
      console.error('Error fetching alerts:', err);
      setError(err.message || 'Failed to load alerts');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  // Handle refresh
  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    fetchAlerts(false);
  }, [fetchAlerts]);

  // Initial load
  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  // Check if reading has alerts
  const hasAlert = (reading: SensorReading) => {
    return (
      (reading.co2 !== null && reading.co2 > 1000) ||
      (reading.co !== null && reading.co > 9) ||
      (reading.pm25 !== null && reading.pm25 > 50)
    );
  };

  // Get alert severity
  const getAlertSeverity = (reading: SensorReading) => {
    if (reading.co2 !== null && reading.co2 > 2000) return 'critical';
    if (reading.co !== null && reading.co > 15) return 'critical';
    if (reading.pm25 !== null && reading.pm25 > 100) return 'critical';
    
    if (reading.co2 !== null && reading.co2 > 1500) return 'high';
    if (reading.co !== null && reading.co > 12) return 'high';
    if (reading.pm25 !== null && reading.pm25 > 75) return 'high';
    
    if (reading.co2 !== null && reading.co2 > 1000) return 'warning';
    if (reading.co !== null && reading.co > 9) return 'warning';
    if (reading.pm25 !== null && reading.pm25 > 50) return 'warning';
    
    return 'normal';
  };

  // Get alert messages
  const getAlertMessages = (reading: SensorReading) => {
    const messages: string[] = [];
    if (reading.co2 !== null && reading.co2 > 1000) {
      messages.push(`CO₂ level is ${reading.co2} ppm (threshold: 1000 ppm)`);
    }
    if (reading.co !== null && reading.co > 9) {
      messages.push(`CO level is ${reading.co} ppm (threshold: 9 ppm)`);
    }
    if (reading.pm25 !== null && reading.pm25 > 50) {
      messages.push(`PM2.5 level is ${reading.pm25} µg/m³ (threshold: 50 µg/m³)`);
    }
    return messages;
  };

  // Render alert card
  const renderAlertCard = (reading: SensorReading, index: number) => {
    const severity = getAlertSeverity(reading);
    const messages = getAlertMessages(reading);
    
    const severityColor = 
      severity === 'critical' ? COLORS.STATUS_ERROR :
      severity === 'high' ? '#ff6d00' :
      severity === 'warning' ? COLORS.STATUS_WARNING :
      COLORS.STATUS_ACTIVE;

    return (
      <View
        key={reading.id || index}
        style={[
          styles.alertCard,
          { borderLeftWidth: 4, borderLeftColor: severityColor }
        ]}
      >
        <View style={styles.alertHeader}>
          <View style={[styles.severityBadge, { backgroundColor: severityColor }]}>
            <Text style={styles.severityText}>{severity.toUpperCase()}</Text>
          </View>
          <Text style={styles.alertTime}>{formatTimestamp(reading.timestamp)}</Text>
        </View>

        {messages.map((msg, idx) => (
          <Text key={idx} style={styles.alertMessage}>⚠️ {msg}</Text>
        ))}

        <View style={styles.alertDetails}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>CO₂:</Text>
            <Text style={[styles.detailValue, (reading.co2 && reading.co2 > 1000) ? { color: COLORS.STATUS_ERROR } : null]}>
              {reading.co2?.toFixed(1) || '--'} ppm
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>CO:</Text>
            <Text style={[styles.detailValue, (reading.co && reading.co > 9) ? { color: COLORS.STATUS_ERROR } : null]}>
              {reading.co?.toFixed(1) || '--'} ppm
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>PM2.5:</Text>
            <Text style={[styles.detailValue, (reading.pm25 && reading.pm25 > 50) ? { color: COLORS.STATUS_ERROR } : null]}>
              {reading.pm25?.toFixed(1) || '--'} µg/m³
            </Text>
          </View>
        </View>
      </View>
    );
  };

  // Filter only readings with alerts
  const alertReadings = recentData.filter(hasAlert);

  if (loading && recentData.length === 0) {
    return <LoadingView message="Loading alerts..." />;
  }

  if (error && recentData.length === 0) {
    return <ErrorView message={error} onRetry={() => fetchAlerts()} />;
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.PRIMARY}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>⚠️ Alerts</Text>
          <Text style={styles.subtitle}>Last 24 hours</Text>
        </View>

        {/* Alerts list */}
        <View style={styles.alertsList}>
          {alertReadings.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>✓</Text>
              <Text style={styles.emptyText}>No active alerts</Text>
              <Text style={styles.emptySubtext}>All air quality levels are within safe limits</Text>
            </View>
          ) : (
            <>
              <Text style={styles.alertCount}>
                {alertReadings.length} alert{alertReadings.length > 1 ? 's' : ''} found
              </Text>
              {alertReadings.map(renderAlertCard)}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 40,
    backgroundColor: COLORS.GLASS_LIGHT,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
  },
  alertCount: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  alertsList: {
    padding: 16,
  },
  alertCard: {
    backgroundColor: COLORS.CARD_BACKGROUND,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    shadowColor: 'rgba(139, 92, 246, 0.3)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  severityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  severityText: {
    color: COLORS.TEXT_PRIMARY,
    fontSize: 12,
    fontWeight: 'bold',
  },
  alertTime: {
    fontSize: 12,
    color: COLORS.TEXT_SECONDARY,
  },
  alertMessage: {
    fontSize: 14,
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 8,
    lineHeight: 20,
  },
  alertDetails: {
    borderTopWidth: 1,
    borderTopColor: COLORS.BORDER,
    paddingTop: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  detailLabel: {
    fontSize: 12,
    color: COLORS.TEXT_SECONDARY,
  },
  detailValue: {
    fontSize: 12,
    color: COLORS.TEXT_PRIMARY,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
  },
});

export default Alerts;
