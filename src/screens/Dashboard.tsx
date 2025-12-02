import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SensorCard from '../components/SensorCard';
import LoadingView from '../components/LoadingView';
import ErrorView from '../components/ErrorView';
import Chart from '../components/Chart';
import { SensorReading } from '../types';
import supabaseService from '../services/supabaseService';
import cacheService, { CACHE_KEYS } from '../services/cacheService';
import { COLORS } from '../utils/colorUtils';
import { format } from 'date-fns';

const Dashboard: React.FC = () => {
  const [sensorData, setSensorData] = useState<SensorReading | null>(null);
  const [historyData, setHistoryData] = useState<SensorReading[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [refreshInterval, setRefreshInterval] = useState<NodeJS.Timeout | null>(null);



  // Fetch latest sensor data
  const fetchLatestData = useCallback(async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
    }
    setError(null);

    try {
      const reading = await supabaseService.getLatest();
      
      if (reading) {
        setSensorData(reading);
        
        // Cache the data
        await cacheService.set(CACHE_KEYS.SENSOR_DATA, reading);
      } else {
        // No data available in database
        setError('No sensor data available yet');
      }

      // Fetch history data for charts (7 days daily averages)
      try {
        const history = await supabaseService.getDailyAverages(7);
        if (history && history.length > 0) {
          setHistoryData(history); // Already in correct order (oldest first)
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

  // Start auto-refresh (polling every 10 seconds)
  const startAutoRefresh = useCallback(() => {
    const interval = setInterval(() => {
      console.log('Auto-refreshing data...');
      fetchLatestData(false);
    }, 10000); // 10 seconds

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

  // Setup realtime subscription
  useEffect(() => {
    console.log('Setting up realtime subscription...');
    
    supabaseService.subscribeToSensorData(
      (newReading) => {
        console.log('New data received via realtime:', newReading);
        // Update current sensor data
        setSensorData(newReading);
        
        // Refresh history data to update charts
        fetchLatestData(false);
      }
    );

    return () => {
      console.log('Cleaning up realtime subscription...');
      supabaseService.unsubscribeFromSensorData();
    };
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

  // Check if any sensor has warning or danger status
  const hasAlert = sensorData && (
    (sensorData.co2 !== null && sensorData.co2 > 800) ||
    (sensorData.co !== null && sensorData.co > 4) ||
    (sensorData.pm25 !== null && sensorData.pm25 > 35)
  );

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
        {/* Header with Notification Bell */}
        <View style={styles.header}>
          <Text style={styles.title}>Air Quality Monitor</Text>
          <TouchableOpacity style={styles.notificationButton}>
            <Ionicons 
              name={hasAlert ? "notifications" : "notifications-outline"} 
              size={28} 
              color={hasAlert ? "#ff6b35" : COLORS.TEXT_PRIMARY} 
            />
            {hasAlert && <View style={styles.notificationDot} />}
          </TouchableOpacity>
        </View>

        {/* Sensor cards */}
        {sensorData && (
          <View style={styles.cardsContainer}>
            <SensorCard
              title="CO₂ (Carbon Dioxide)"
              value={sensorData.co2}
              unit="ppm"
              status={
                sensorData.co2 === null ? 'unknown' :
                sensorData.co2 > 1000 ? 'danger' :
                sensorData.co2 > 800 ? 'warning' : 'good'
              }
            />

            <SensorCard
              title="CO (Carbon Monoxide)"
              value={sensorData.co}
              unit="ppm"
              status={
                sensorData.co === null ? 'unknown' :
                sensorData.co > 9 ? 'danger' :
                sensorData.co > 4 ? 'warning' : 'good'
              }
            />

            <SensorCard
              title="PM2.5 (Particulate Matter)"
              value={sensorData.pm25}
              unit="µg/m³"
              status={
                sensorData.pm25 === null ? 'unknown' :
                sensorData.pm25 > 50 ? 'danger' :
                sensorData.pm25 > 35 ? 'warning' : 'good'
              }
            />

            {/* Charts - 7 Days Daily Averages */}
            {historyData && historyData.length > 0 && (
              <>
                <View style={styles.chartSection}>
                  <Text style={styles.chartTitle}>CO₂</Text>
                  <Chart
                    data={historyData.map(d => d?.co2 || 0)}
                    labels={historyData.map(d => {
                      const date = new Date(d.timestamp);
                      return format(date, 'MMM dd');
                    })}
                    color="#6366f1"
                    title=""
                    yAxisSuffix=" ppm"
                  />
                </View>

                <View style={styles.chartSection}>
                  <Text style={styles.chartTitle}>CO</Text>
                  <Chart
                    data={historyData.map(d => d?.co || 0)}
                    labels={historyData.map(d => {
                      const date = new Date(d.timestamp);
                      return format(date, 'MMM dd');
                    })}
                    color="#ec4899"
                    title=""
                    yAxisSuffix=" ppm"
                  />
                </View>

                <View style={styles.chartSection}>
                  <Text style={styles.chartTitle}>PM2.5</Text>
                  <Chart
                    data={historyData.map(d => d?.pm25 || 0)}
                    labels={historyData.map(d => {
                      const date = new Date(d.timestamp);
                      return format(date, 'MMM dd');
                    })}
                    color="#8b5cf6"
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 40,
    backgroundColor: COLORS.GLASS_LIGHT,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    shadowColor: 'rgba(139, 92, 246, 0.3)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    flex: 1,
  },
  notificationButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.CARD_BACKGROUND,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    shadowColor: 'rgba(139, 92, 246, 0.3)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  notificationDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#ff6b35',
    borderWidth: 2,
    borderColor: COLORS.GLASS_LIGHT,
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
