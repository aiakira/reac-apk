import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SensorReading } from '../types';
import supabaseService from '../services/supabaseService';
import LoadingView from '../components/LoadingView';
import ErrorView from '../components/ErrorView';
import { COLORS } from '../utils/colorUtils';
import { formatTimestamp, formatTime } from '../utils/dateUtils';

type IntervalType = '1h' | '6h' | '1d';

const History: React.FC = () => {
  const [historyData, setHistoryData] = useState<SensorReading[]>([]);
  const [interval, setInterval] = useState<IntervalType>('1h');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [selectedMetric, setSelectedMetric] = useState<'co2' | 'co' | 'pm25'>('co2');

  // Fetch history data
  const fetchHistory = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
    }
    setError(null);

    try {
      let data: SensorReading[] = [];
      
      // Get data based on interval
      if (interval === '1h') {
        data = await supabaseService.getHistoryByTimeRange(1);
      } else if (interval === '6h') {
        data = await supabaseService.getHistoryByTimeRange(6);
      } else if (interval === '1d') {
        data = await supabaseService.getHistoryByTimeRange(24);
      }
      
      setHistoryData(data);
    } catch (err: any) {
      console.error('Error fetching history:', err);
      setError('Failed to load history data');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [interval]);

  // Handle refresh
  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    fetchHistory(false);
  }, [fetchHistory]);

  // Initial load
  useEffect(() => {
    fetchHistory();
  }, [interval]);

  // Calculate statistics
  const getStatistics = () => {
    if (historyData.length === 0) return null;

    const values = historyData
      .map(d => {
        switch (selectedMetric) {
          case 'co2': return d.co2;
          case 'co': return d.co;
          case 'pm25': return d.pm25;
        }
      })
      .filter(v => v !== null) as number[];

    if (values.length === 0) return null;

    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const max = Math.max(...values);
    const min = Math.min(...values);
    const latest = values[values.length - 1];

    return { avg, max, min, latest, count: values.length };
  };

  const stats = getStatistics();

  // Get metric info
  const getMetricInfo = () => {
    switch (selectedMetric) {
      case 'co2':
        return { title: 'CO₂', unit: 'ppm', color: '#f59e0b', threshold: 1000 };
      case 'co':
        return { title: 'CO', unit: 'ppm', color: '#ef4444', threshold: 9 };
      case 'pm25':
        return { title: 'PM2.5', unit: 'µg/m³', color: '#a855f7', threshold: 50 };
    }
  };

  const metricInfo = getMetricInfo();

  if (loading) {
    return <LoadingView message="Loading history data..." />;
  }

  if (error) {
    return <ErrorView message={error} onRetry={() => fetchHistory()} />;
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
          <Text style={styles.title}>Data History</Text>
          <Text style={styles.subtitle}>View historical sensor readings</Text>
        </View>

        {/* Interval selector */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Time Range:</Text>
          <View style={styles.buttonGroup}>
            <TouchableOpacity
              style={[styles.intervalButton, interval === '1h' && styles.intervalButtonActive]}
              onPress={() => setInterval('1h')}
            >
              <Text style={[styles.intervalText, interval === '1h' && styles.intervalTextActive]}>
                1 Hour
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.intervalButton, interval === '6h' && styles.intervalButtonActive]}
              onPress={() => setInterval('6h')}
            >
              <Text style={[styles.intervalText, interval === '6h' && styles.intervalTextActive]}>
                6 Hours
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.intervalButton, interval === '1d' && styles.intervalButtonActive]}
              onPress={() => setInterval('1d')}
            >
              <Text style={[styles.intervalText, interval === '1d' && styles.intervalTextActive]}>
                1 Day
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Metric selector */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Select Metric:</Text>
          <View style={styles.metricButtons}>
            <TouchableOpacity
              style={[
                styles.metricButton,
                selectedMetric === 'co2' && { backgroundColor: '#f59e0b' },
              ]}
              onPress={() => setSelectedMetric('co2')}
            >
              <Text
                style={[
                  styles.metricButtonText,
                  selectedMetric === 'co2' && styles.metricButtonTextActive,
                ]}
              >
                CO₂
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.metricButton,
                selectedMetric === 'co' && { backgroundColor: '#ef4444' },
              ]}
              onPress={() => setSelectedMetric('co')}
            >
              <Text
                style={[
                  styles.metricButtonText,
                  selectedMetric === 'co' && styles.metricButtonTextActive,
                ]}
              >
                CO
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.metricButton,
                selectedMetric === 'pm25' && { backgroundColor: '#a855f7' },
              ]}
              onPress={() => setSelectedMetric('pm25')}
            >
              <Text
                style={[
                  styles.metricButtonText,
                  selectedMetric === 'pm25' && styles.metricButtonTextActive,
                ]}
              >
                PM2.5
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Statistics Cards */}
        {stats && (
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Latest</Text>
              <Text style={[styles.statValue, { color: metricInfo.color }]}>
                {stats.latest.toFixed(1)}
              </Text>
              <Text style={styles.statUnit}>{metricInfo.unit}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Average</Text>
              <Text style={[styles.statValue, { color: metricInfo.color }]}>
                {stats.avg.toFixed(1)}
              </Text>
              <Text style={styles.statUnit}>{metricInfo.unit}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Max</Text>
              <Text style={[styles.statValue, { color: metricInfo.color }]}>
                {stats.max.toFixed(1)}
              </Text>
              <Text style={styles.statUnit}>{metricInfo.unit}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Min</Text>
              <Text style={[styles.statValue, { color: metricInfo.color }]}>
                {stats.min.toFixed(1)}
              </Text>
              <Text style={styles.statUnit}>{metricInfo.unit}</Text>
            </View>
          </View>
        )}

        {/* Threshold Info */}
        <View style={styles.thresholdCard}>
          <Text style={styles.thresholdLabel}>⚠️ Warning Threshold</Text>
          <Text style={styles.thresholdValue}>
            {metricInfo.threshold} {metricInfo.unit}
          </Text>
        </View>

        {/* Data List */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>
            Recent Readings ({historyData.length} records)
          </Text>
          {historyData.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📊</Text>
              <Text style={styles.emptyText}>No data available</Text>
            </View>
          ) : (
            historyData.slice(0, 20).map((reading, index) => {
              const value = reading[selectedMetric];
              const isHigh = value !== null && value > metricInfo.threshold;
              
              return (
                <View
                  key={reading.id || index}
                  style={[
                    styles.dataRow,
                    isHigh && styles.dataRowWarning,
                  ]}
                >
                  <View style={styles.dataLeft}>
                    <Text style={styles.dataTime}>
                      {formatTime(reading.timestamp)}
                    </Text>
                    <Text style={styles.dataDate}>
                      {formatTimestamp(reading.timestamp).split(' ')[0]}
                    </Text>
                  </View>
                  <View style={styles.dataRight}>
                    <Text
                      style={[
                        styles.dataValue,
                        { color: isHigh ? COLORS.STATUS_ERROR : metricInfo.color },
                      ]}
                    >
                      {value !== null ? value.toFixed(1) : '--'}
                    </Text>
                    <Text style={styles.dataUnit}>{metricInfo.unit}</Text>
                  </View>
                  {isHigh && (
                    <View style={styles.warningBadge}>
                      <Text style={styles.warningBadgeText}>!</Text>
                    </View>
                  )}
                </View>
              );
            })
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
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 8,
    fontWeight: '600',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  intervalButton: {
    flex: 1,
    backgroundColor: COLORS.CARD_BACKGROUND,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  intervalButtonActive: {
    backgroundColor: COLORS.PRIMARY,
    borderColor: COLORS.PRIMARY,
  },
  intervalText: {
    color: COLORS.TEXT_SECONDARY,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  intervalTextActive: {
    color: COLORS.TEXT_PRIMARY,
  },
  metricButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  metricButton: {
    flex: 1,
    backgroundColor: COLORS.CARD_BACKGROUND,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  metricButtonText: {
    color: COLORS.TEXT_SECONDARY,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  metricButtonTextActive: {
    color: COLORS.TEXT_PRIMARY,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.CARD_BACKGROUND,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  statUnit: {
    fontSize: 10,
    color: COLORS.TEXT_SECONDARY,
  },
  thresholdCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: COLORS.STATUS_WARNING + '20',
    padding: 12,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  thresholdLabel: {
    fontSize: 12,
    color: COLORS.STATUS_WARNING,
    fontWeight: '600',
  },
  thresholdValue: {
    fontSize: 14,
    color: COLORS.STATUS_WARNING,
    fontWeight: 'bold',
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.CARD_BACKGROUND,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  dataRowWarning: {
    borderColor: COLORS.STATUS_ERROR,
    backgroundColor: COLORS.STATUS_ERROR + '10',
  },
  dataLeft: {
    flex: 1,
  },
  dataTime: {
    fontSize: 14,
    color: COLORS.TEXT_PRIMARY,
    fontWeight: '600',
  },
  dataDate: {
    fontSize: 11,
    color: COLORS.TEXT_SECONDARY,
    marginTop: 2,
  },
  dataRight: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  dataValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  dataUnit: {
    fontSize: 12,
    color: COLORS.TEXT_SECONDARY,
  },
  warningBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.STATUS_ERROR,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  warningBadgeText: {
    color: COLORS.TEXT_PRIMARY,
    fontSize: 12,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.TEXT_SECONDARY,
  },
});

export default History;
