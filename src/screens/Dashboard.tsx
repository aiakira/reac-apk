import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import SensorCard from '../components/SensorCard';
import StatusBadge from '../components/StatusBadge';
import LoadingView from '../components/LoadingView';
import ErrorView from '../components/ErrorView';
import Chart from '../components/Chart';
import { SensorReading } from '../types';
import supabaseService from '../services/supabaseService';
import cacheService, { CACHE_KEYS } from '../services/cacheService';
import { COLORS } from '../utils/colorUtils';
import { formatTimestamp, isOlderThan } from '../utils/dateUtils';
import { areAllMetricsNormal, hasAnyMetricExceeded } from '../utils/validationUtils';

const Dashboard: React.FC = () => {
  const [sensorData, setSensorData] = useState<SensorReading | null>(null);
  const [historyData, setHistoryData] = useState<SensorReading[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isFromCache, setIsFromCache] = useState<boolean>(false);
  const [refreshInterval, setRefreshInterval] = useState<NodeJS.Timeout | null>(null);



  // Fetch latest sensor data
  const fetchLatestData = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
    }
    setError(null);
    setIsFromCache(false);

    try {
      const reading = await supabaseService.getLatest();
      
      if (reading) {
        setSensorData(reading);
        setLastUpdated(new Date().toISOString());
        
        // Cache the data
        await cacheService.set(CACHE_KEYS.SENSOR_DATA, reading);
      } else {
        // No data available in database
        setError('No sensor data available yet');
      }

      // Fetch history data for charts
      try {
        const history = await supabaseService.getHistory(20);
        if (history && history.length > 0) {
          setHistoryData(history.reverse()); // Reverse to show oldest first
        }
      } catch (histErr) {
        console.log('Failed to fetch history data:', histErr);
        // Don't show error, just skip charts
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      
      // Try to load from cache
      const cachedData = await cacheService.get<SensorReading>(CACHE_KEYS.SENSOR_DATA);
      if (cachedData) {
        setSensorData(cachedData);
        setIsFromCache(true);
        const cacheTimestamp = await cacheService.getTimestamp(CACHE_KEYS.SENSOR_DATA);
        if (cacheTimestamp) {
          setLastUpdated(new Date(cacheTimestamp).toISOString());
        }
      } else {
        setError('Failed to load data. Please check your connection.');
      }
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);



  // Handle refresh
  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    fetchLatestData(false);
  }, [fetchLatestData]);

  // Start auto-refresh (polling every 60 seconds)
  const startAutoRefresh = useCallback(() => {
    const interval = setInterval(() => {
      console.log('Auto-refreshing data...');
      fetchLatestData(false);
    }, 60000); // 60 seconds

    setRefreshInterval(interval);
  }, [fetchLatestData]);

  // Stop auto-refresh
  const stopAutoRefresh = useCallback(() => {
    if (refreshInterval) {
      clearInterval(refreshInterval);
      setRefreshInterval(null);
    }
  }, [refreshInterval]);

  // Initial load
  useEffect(() => {
    fetchLatestData();
  }, []);

  // Setup auto-refresh
  useEffect(() => {
    startAutoRefresh();
    return () => stopAutoRefresh();
  }, [fetchLatestData]);

  // Render loading state
  if (loading && !sensorData) {
    return <LoadingView message="Loading sensor data..." />;
  }

  // Render error state
  if (error && !sensorData) {
    return (
      <ErrorView 
        message={error} 
        onRetry={() => fetchLatestData()} 
      />
    );
  }

  // Render no data state
  if (!loading && !sensorData) {
    return (
      <View style={styles.container}>
        <View style={styles.noDataContainer}>
          <Text style={styles.noDataTitle}>📊 No Sensor Data</Text>
          <Text style={styles.noDataText}>
            Database belum memiliki data sensor.{'\n\n'}
            Silakan setup database Supabase terlebih dahulu.{'\n\n'}
            Lihat file SUPABASE_SETUP.md untuk instruksi lengkap.
          </Text>
          <Text 
            style={styles.retryButton}
            onPress={() => fetchLatestData()}
          >
            🔄 Retry
          </Text>
        </View>
      </View>
    );
  }

  // Check if data is stale
  const isStale = sensorData && isOlderThan(sensorData.timestamp, 5);

  // Check air quality status
  const allMetricsNormal = sensorData ? areAllMetricsNormal(sensorData) : true;
  const hasWarnings = sensorData ? hasAnyMetricExceeded(sensorData) : false;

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
          <Text style={styles.title}>Air Quality Monitor</Text>
          {lastUpdated && (
            <Text style={styles.lastUpdated}>
              Last updated: {formatTimestamp(lastUpdated)}
            </Text>
          )}
        </View>

        {/* Cache indicator */}
        {isFromCache && (
          <View style={styles.cacheBanner}>
            <Text style={styles.cacheText}>📱 Showing cached data</Text>
          </View>
        )}

        {/* Stale data warning */}
        {isStale && (
          <View style={styles.warningBanner}>
            <Text style={styles.warningText}>⚠️ Data is older than 5 minutes</Text>
          </View>
        )}



        {/* Status banner */}
        {sensorData && (
          <View style={styles.statusContainer}>
            {allMetricsNormal ? (
              <StatusBadge status="active" text="Good Air Quality" />
            ) : (
              <StatusBadge status="warning" text="Air Quality Alert" />
            )}
          </View>
        )}

        {/* Alert banner */}
        {hasWarnings && (
          <View style={styles.alertBanner}>
            <Text style={styles.alertText}>
              ⚠️ Some metrics exceed recommended thresholds
            </Text>
          </View>
        )}

        {/* Sensor cards */}
        {sensorData && (
          <View style={styles.cardsContainer}>
            <SensorCard
              title="CO₂ (Carbon Dioxide)"
              value={sensorData.co2}
              unit="ppm"
              status={
                sensorData.co2 === null ? 'good' :
                sensorData.co2 > 1000 ? 'danger' :
                sensorData.co2 > 800 ? 'warning' : 'good'
              }
            />

            <SensorCard
              title="CO (Carbon Monoxide)"
              value={sensorData.co}
              unit="ppm"
              status={
                sensorData.co === null ? 'good' :
                sensorData.co > 9 ? 'danger' :
                sensorData.co > 4 ? 'warning' : 'good'
              }
            />

            <SensorCard
              title="PM2.5 (Particulate Matter)"
              value={sensorData.pm25}
              unit="µg/m³"
              status={
                sensorData.pm25 === null ? 'good' :
                sensorData.pm25 > 50 ? 'danger' :
                sensorData.pm25 > 35 ? 'warning' : 'good'
              }
            />

            {/* Charts */}
            {historyData && historyData.length > 0 && (
              <>
                <View style={styles.chartSection}>
                  <Text style={styles.chartTitle}>CO₂ Trend (Last 20 readings)</Text>
                  <Chart
                    data={historyData.map(d => d?.co2 || 0)}
                    labels={historyData.map((d, i) => `${i + 1}`)}
                    color="#f59e0b"
                    title=""
                    yAxisSuffix=" ppm"
                  />
                </View>

                <View style={styles.chartSection}>
                  <Text style={styles.chartTitle}>CO Trend (Last 20 readings)</Text>
                  <Chart
                    data={historyData.map(d => d?.co || 0)}
                    labels={historyData.map((d, i) => `${i + 1}`)}
                    color="#ef4444"
                    title=""
                    yAxisSuffix=" ppm"
                  />
                </View>

                <View style={styles.chartSection}>
                  <Text style={styles.chartTitle}>PM2.5 Trend (Last 20 readings)</Text>
                  <Chart
                    data={historyData.map(d => d?.pm25 || 0)}
                    labels={historyData.map((d, i) => `${i + 1}`)}
                    color="#a855f7"
                    title=""
                    yAxisSuffix=" µg/m³"
                  />
                </View>
              </>
            )}
          </View>
        )}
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
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 4,
  },
  lastUpdated: {
    fontSize: 13,
    color: COLORS.TEXT_SECONDARY,
  },
  cacheBanner: {
    backgroundColor: COLORS.GLASS_MEDIUM,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.PRIMARY_LIGHT + '40',
  },
  cacheText: {
    color: COLORS.PRIMARY,
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '600',
  },
  warningBanner: {
    backgroundColor: COLORS.GLASS_MEDIUM,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.STATUS_WARNING + '40',
  },
  warningText: {
    color: COLORS.STATUS_WARNING,
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '600',
  },
  alertBanner: {
    backgroundColor: COLORS.GLASS_MEDIUM,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.STATUS_ERROR + '40',
  },
  alertText: {
    color: COLORS.STATUS_ERROR,
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '600',
  },
  deviceSelector: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  selectorLabel: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 8,
  },
  picker: {
    backgroundColor: COLORS.CARD_BACKGROUND,
    color: COLORS.TEXT_PRIMARY,
  },
  statusContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  cardsContainer: {
    padding: 20,
  },
  chartSection: {
    marginTop: 8,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 12,
  },
  noDataContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  noDataTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 16,
    textAlign: 'center',
  },
  noDataText: {
    fontSize: 16,
    color: COLORS.TEXT_SECONDARY,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  retryButton: {
    fontSize: 18,
    color: COLORS.PRIMARY,
    fontWeight: '600',
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: COLORS.GLASS_LIGHT,
    borderRadius: 12,
    overflow: 'hidden',
  },
});

export default Dashboard;
