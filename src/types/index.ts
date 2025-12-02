// Sensor Reading
export interface SensorReading {
  id: number;
  co: number | null;
  co2: number | null;
  pm25: number | null;
  timestamp: string;
}

// API Response Wrapper
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  count?: number;
}

// Device
export interface Device {
  id: number;
  device_id: string;
  device_name: string;
  location: string;
  status: 'active' | 'inactive';
  last_seen: string;
  created_at: string;
}

// Alert
export interface Alert {
  id: number;
  device_id: string;
  alert_type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  value: number;
  threshold: number;
  is_resolved: boolean;
  created_at: string;
}

// Statistics
export interface Stats {
  device_id: string;
  period: '24h' | '7d' | '30d';
  stats: {
    temperature: MetricStats;
    humidity: MetricStats;
    co2: MetricStats;
    air_quality: AQIStats;
  };
  reading_count: number;
}

export interface MetricStats {
  current: number;
  avg: number;
  min: number;
  max: number;
}

export interface AQIStats {
  current_aqi: number;
  avg_aqi: number;
  status: string;
}

// Historical Data Point
export interface HistoricalDataPoint {
  timestamp: string;
  avg_temperature?: number;
  avg_humidity?: number;
  avg_co2?: number;
  avg_pm25?: number;
  avg_pm10?: number;
  avg_tvoc?: number;
  avg_aqi?: number;
  min_temperature?: number;
  max_temperature?: number;
  reading_count?: number;
}

// App Configuration
export interface AppConfig {
  apiBaseUrl: string;
  refreshInterval: number;
  temperatureUnit: 'C' | 'F';
  enableNotifications: boolean;
}

// Cache Entry
export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

// History Options
export interface HistoryOptions {
  startDate?: string;
  endDate?: string;
  limit?: number;
  interval?: '1h' | '6h' | '1d';
}

// Alert Filters
export interface AlertFilters {
  device_id?: string;
  severity?: 'low' | 'medium' | 'high' | 'critical';
  resolved?: boolean;
}

// Sensor Card Props
export interface SensorCardProps {
  title: string;
  value: number | null;
  unit: string;
  status: 'good' | 'warning' | 'danger' | 'unknown';
  icon?: string;
  trend?: 'up' | 'down' | 'stable';
}

// Status Badge Props
export interface StatusBadgeProps {
  status: 'active' | 'inactive' | 'warning' | 'error';
  text: string;
}

// Chart Props
export interface ChartProps {
  data: number[];
  labels: string[];
  color: string;
  title: string;
  yAxisSuffix?: string;
}

// Error View Props
export interface ErrorViewProps {
  message: string;
  onRetry: () => void;
}

// Loading View Props
export interface LoadingViewProps {
  message?: string;
}
