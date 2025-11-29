import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import LoadingView from '../components/LoadingView';
import ErrorView from '../components/ErrorView';
import { Alert, Device, AlertFilters } from '../types';
import apiService from '../services/apiService';
import { COLORS, getSeverityColor } from '../utils/colorUtils';
import { formatTimestamp } from '../utils/dateUtils';

const Alerts: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Fetch devices
  const fetchDevices = useCallback(async () => {
    try {
      const devicesData = await apiService.getDevices();
      setDevices(devicesData);
    } catch (err) {
      console.error('Error fetching devices:', err);
    }
  }, []);

  // Fetch alerts
  const fetchAlerts = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
    }
    setError(null);

    try {
      const filters: AlertFilters = {};

      if (selectedDevice !== 'all') {
        filters.device_id = selectedDevice;
      }

      if (selectedSeverity !== 'all') {
        filters.severity = selectedSeverity as 'low' | 'medium' | 'high' | 'critical';
      }

      const alertsData = await apiService.getAlerts(filters);
      setAlerts(alertsData);
    } catch (err: any) {
      console.error('Error fetching alerts:', err);
      setError(err.message || 'Failed to load alerts');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [selectedDevice, selectedSeverity]);

  // Handle refresh
  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    fetchAlerts(false);
  }, [fetchAlerts]);

  // Initial load
  useEffect(() => {
    fetchDevices();
  }, []);

  // Fetch alerts when filters change
  useEffect(() => {
    fetchAlerts();
  }, [selectedDevice, selectedSeverity]);

  // Render alert card
  const renderAlertCard = (alert: Alert) => {
    const severityColor = getSeverityColor(alert.severity);
    const isHighSeverity = alert.severity === 'high' || alert.severity === 'critical';

    return (
      <View
        key={alert.id}
        style={[
          styles.alertCard,
          isHighSeverity && { backgroundColor: COLORS.STATUS_ERROR + '20', borderColor: COLORS.STATUS_ERROR },
        ]}
      >
        <View style={styles.alertHeader}>
          <View style={[styles.severityBadge, { backgroundColor: severityColor }]}>
            <Text style={styles.severityText}>{alert.severity.toUpperCase()}</Text>
          </View>
          <Text style={styles.alertTime}>{formatTimestamp(alert.created_at)}</Text>
        </View>

        <Text style={styles.alertType}>{alert.alert_type.replace(/_/g, ' ').toUpperCase()}</Text>
        <Text style={styles.alertMessage}>{alert.message}</Text>

        <View style={styles.alertDetails}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Device:</Text>
            <Text style={styles.detailValue}>{alert.device_id}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Value:</Text>
            <Text style={styles.detailValue}>{alert.value}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Threshold:</Text>
            <Text style={styles.detailValue}>{alert.threshold}</Text>
          </View>
        </View>
      </View>
    );
  };

  if (loading && alerts.length === 0) {
    return <LoadingView message="Loading alerts..." />;
  }

  if (error && alerts.length === 0) {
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
          <Text style={styles.title}>Alerts</Text>
        </View>

        {/* Filters */}
        <View style={styles.filters}>
          {/* Device filter */}
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Device:</Text>
            <Picker
              selectedValue={selectedDevice}
              onValueChange={setSelectedDevice}
              style={styles.picker}
            >
              <Picker.Item label="All Devices" value="all" />
              {devices.map((device) => (
                <Picker.Item
                  key={device.device_id}
                  label={device.device_name}
                  value={device.device_id}
                />
              ))}
            </Picker>
          </View>

          {/* Severity filter */}
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Severity:</Text>
            <Picker
              selectedValue={selectedSeverity}
              onValueChange={setSelectedSeverity}
              style={styles.picker}
            >
              <Picker.Item label="All Severities" value="all" />
              <Picker.Item label="Low" value="low" />
              <Picker.Item label="Medium" value="medium" />
              <Picker.Item label="High" value="high" />
              <Picker.Item label="Critical" value="critical" />
            </Picker>
          </View>
        </View>

        {/* Alerts list */}
        <View style={styles.alertsList}>
          {alerts.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>✓</Text>
              <Text style={styles.emptyText}>No active alerts</Text>
              <Text style={styles.emptySubtext}>All systems are operating normally</Text>
            </View>
          ) : (
            alerts.map(renderAlertCard)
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
    padding: 16,
    paddingTop: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
  },
  filters: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  filterSection: {
    marginBottom: 12,
  },
  filterLabel: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 8,
  },
  picker: {
    backgroundColor: COLORS.CARD_BACKGROUND,
    color: COLORS.TEXT_PRIMARY,
  },
  alertsList: {
    padding: 16,
  },
  alertCard: {
    backgroundColor: COLORS.CARD_BACKGROUND,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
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
  alertType: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 8,
  },
  alertMessage: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 12,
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
