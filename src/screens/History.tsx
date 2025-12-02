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
import Chart from '../components/Chart';
import { COLORS } from '../utils/colorUtils';
import { formatTimestamp, formatTime } from '../utils/dateUtils';
import { format, subDays, subWeeks, subMonths } from 'date-fns';

type IntervalType = '1h' | '6h' | '1d' | '7d' | '30d';
type DatePreset = 'today' | 'yesterday' | 'lastWeek' | 'lastMonth' | 'custom';

const History: React.FC = () => {
  const [historyData, setHistoryData] = useState<SensorReading[]>([]);
  const [interval, setInterval] = useState<IntervalType>('1h');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [selectedMetric, setSelectedMetric] = useState<'co2' | 'co' | 'pm25'>('co2');
  const [datePreset, setDatePreset] = useState<DatePreset>('today');
  const [customDate, setCustomDate] = useState<Date>(new Date());

  // Get date range based on preset
  const getDateRange = useCallback(() => {
    const now = new Date();
    let targetDate = now;

    switch (datePreset) {
      case 'today':
        targetDate = now;
        break;
      case 'yesterday':
        targetDate = subDays(now, 1);
        break;
      case 'lastWeek':
        targetDate = subWeeks(now, 1);
        break;
      case 'lastMonth':
        targetDate = subMonths(now, 1);
        break;
      case 'custom':
        targetDate = customDate;
        break;
    }

    return targetDate;
  }, [datePreset, customDate]);

  // Fetch history data
  const fetchHistory = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
    }
    setError(null);

    try {
      let data: SensorReading[] = [];
      const targetDate = getDateRange();
      
      // Get data based on interval
      if (interval === '1h') {
        data = await supabaseService.getHistoryByTimeRange(1);
      } else if (interval === '6h') {
        data = await supabaseService.getHistoryByTimeRange(6);
      } else if (interval === '1d') {
        data = await supabaseService.getHistoryByTimeRange(24);
      } else if (interval === '7d') {
        // Get daily averages for 7 days from target date
        data = await supabaseService.getDailyAverages(7);
      } else if (interval === '30d') {
        // Get daily averages for 30 days from target date
        data = await supabaseService.getDailyAverages(30);
      }
      
      setHistoryData(data);
    } catch (err: any) {
      console.error('Error fetching history:', err);
      setError('Failed to load history data');
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [interval, getDateRange]);

  // Handle refresh
  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    fetchHistory(false);
  }, [fetchHistory]);

  // Initial load
  useEffect(() => {
    fetchHistory();
  }, [interval, datePreset, customDate]);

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
        return { title: 'CO₂', unit: 'ppm', color: '#6366f1', threshold: 1000 };
      case 'co':
        return { title: 'CO', unit: 'ppm', color: '#ec4899', threshold: 9 };
      case 'pm25':
        return { title: 'PM2.5', unit: 'µg/m³', color: '#8b5cf6', threshold: 50 };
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

        {/* Filter Section - Simplified */}
        <View style={styles.filterSection}>
          {/* Time Range - Horizontal Scroll */}
          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>⏱️</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
              <TouchableOpacity
                style={[styles.chipButton, interval === '1h' && styles.chipButtonActive]}
                onPress={() => setInterval('1h')}
              >
                <Text style={[styles.chipText, interval === '1h' && styles.chipTextActive]}>1h</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.chipButton, interval === '6h' && styles.chipButtonActive]}
                onPress={() => setInterval('6h')}
              >
                <Text style={[styles.chipText, interval === '6h' && styles.chipTextActive]}>6h</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.chipButton, interval === '1d' && styles.chipButtonActive]}
                onPress={() => setInterval('1d')}
              >
                <Text style={[styles.chipText, interval === '1d' && styles.chipTextActive]}>1d</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.chipButton, interval === '7d' && styles.chipButtonActive]}
                onPress={() => setInterval('7d')}
              >
                <Text style={[styles.chipText, interval === '7d' && styles.chipTextActive]}>7d</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.chipButton, interval === '30d' && styles.chipButtonActive]}
                onPress={() => setInterval('30d')}
              >
                <Text style={[styles.chipText, interval === '30d' && styles.chipTextActive]}>30d</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          {/* Metric Selector - Horizontal */}
          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>📊</Text>
            <View style={styles.metricChips}>
              <TouchableOpacity
                style={[styles.metricChip, selectedMetric === 'co2' && styles.metricChipCO2]}
                onPress={() => setSelectedMetric('co2')}
              >
                <Text style={[styles.chipText, selectedMetric === 'co2' && styles.chipTextActive]}>
                  CO₂
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.metricChip, selectedMetric === 'co' && styles.metricChipCO]}
                onPress={() => setSelectedMetric('co')}
              >
                <Text style={[styles.chipText, selectedMetric === 'co' && styles.chipTextActive]}>
                  CO
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.metricChip, selectedMetric === 'pm25' && styles.metricChipPM25]}
                onPress={() => setSelectedMetric('pm25')}
              >
                <Text style={[styles.chipText, selectedMetric === 'pm25' && styles.chipTextActive]}>
                  PM2.5
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Statistics Section */}
        <View style={styles.statsSection}>
          <Text style={styles.statsSectionTitle}>📊 Statistics</Text>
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
        </View>

        {/* Chart */}
        {historyData.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>
              {metricInfo.title} Trend Chart
            </Text>
            <View style={styles.chartContainer}>
              <Chart
                data={historyData.map(d => d[selectedMetric] || 0)}
                labels={historyData.map((d) => {
                  if (interval === '7d' || interval === '30d') {
                    // Show date for weekly/monthly
                    const date = new Date(d.timestamp);
                    return format(date, 'MMM dd');
                  } else {
                    // Show time for hourly/daily
                    return formatTime(d.timestamp);
                  }
                })}
                color={metricInfo.color}
                title=""
                yAxisSuffix={` ${metricInfo.unit}`}
              />
            </View>
          </View>
        ) : (
          <View style={styles.section}>
            <View style={styles.noDataChart}>
              <Text style={styles.noDataChartIcon}>📊</Text>
              <Text style={styles.noDataChartText}>
                No {metricInfo.title} data found for this period
              </Text>
              <Text style={styles.noDataChartSubtext}>
                Try selecting a different time range or check your database connection
              </Text>
            </View>
          </View>
        )}

        {/* Data List */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>
            {interval === '7d' || interval === '30d' 
              ? `Daily Averages (${historyData.length} days)` 
              : `Recent Readings (${historyData.length} records)`}
          </Text>
          {(interval === '7d' || interval === '30d') && (
            <Text style={styles.averageNote}>
              📊 Showing daily average values
            </Text>
          )}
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
                    {interval === '7d' || interval === '30d' ? (
                      <>
                        <Text style={styles.dataTime}>
                          {format(new Date(reading.timestamp), 'MMM dd, yyyy')}
                        </Text>
                        <Text style={styles.dataDate}>Daily Avg</Text>
                      </>
                    ) : (
                      <>
                        <Text style={styles.dataTime}>
                          {formatTime(reading.timestamp)}
                        </Text>
                        <Text style={styles.dataDate}>
                          {format(new Date(reading.timestamp), 'dd MMM yyyy')}
                        </Text>
                      </>
                    )}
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
  filterSection: {
    backgroundColor: COLORS.CARD_BACKGROUND,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    shadowColor: 'rgba(139, 92, 246, 0.3)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterLabel: {
    fontSize: 20,
  },
  filterScroll: {
    flex: 1,
  },
  chipButton: {
    backgroundColor: COLORS.BACKGROUND,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  chipButtonActive: {
    backgroundColor: COLORS.PRIMARY,
    borderColor: COLORS.PRIMARY,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.TEXT_SECONDARY,
  },
  chipTextActive: {
    color: COLORS.TEXT_PRIMARY,
  },
  metricChips: {
    flexDirection: 'row',
    gap: 8,
    flex: 1,
  },
  metricChip: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  metricChipCO2: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  metricChipCO: {
    backgroundColor: '#ec4899',
    borderColor: '#ec4899',
  },
  metricChipPM25: {
    backgroundColor: '#8b5cf6',
    borderColor: '#8b5cf6',
  },
  statsSection: {
    backgroundColor: COLORS.CARD_BACKGROUND,
    marginHorizontal: 16,
    marginBottom: 20,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    shadowColor: 'rgba(139, 92, 246, 0.3)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  statsSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 13,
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
    gap: 8,
    marginBottom: 12,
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
    backgroundColor: COLORS.STATUS_WARNING + '20',
    padding: 12,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.STATUS_WARNING + '40',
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
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    shadowColor: 'rgba(139, 92, 246, 0.2)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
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
  chartContainer: {
    backgroundColor: COLORS.CARD_BACKGROUND,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    shadowColor: 'rgba(139, 92, 246, 0.3)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  averageNote: {
    fontSize: 12,
    color: COLORS.PRIMARY,
    marginTop: 4,
    fontStyle: 'italic',
  },
  presetButton: {
    flex: 1,
    backgroundColor: COLORS.CARD_BACKGROUND,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  presetButtonActive: {
    backgroundColor: COLORS.PRIMARY,
    borderColor: COLORS.PRIMARY,
  },
  presetText: {
    color: COLORS.TEXT_SECONDARY,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  presetTextActive: {
    color: COLORS.TEXT_PRIMARY,
  },
  dateInfo: {
    marginTop: 12,
    backgroundColor: COLORS.PRIMARY + '20',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.PRIMARY + '40',
  },
  dateInfoText: {
    fontSize: 13,
    color: COLORS.PRIMARY,
    textAlign: 'center',
    fontWeight: '600',
  },
  noDataChart: {
    backgroundColor: COLORS.CARD_BACKGROUND,
    borderRadius: 12,
    padding: 32,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    alignItems: 'center',
  },
  noDataChartIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  noDataChartText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
    textAlign: 'center',
    marginBottom: 8,
  },
  noDataChartSubtext: {
    fontSize: 13,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
  },
});

export default History;
