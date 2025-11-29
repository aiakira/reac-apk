import { SensorReading, Device, Alert, Stats } from '../types';

// Validate URL format
export const isValidUrl = (url: string): boolean => {
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch (error) {
    return false;
  }
};

// Validate sensor reading structure
export const isValidSensorReading = (data: any): data is SensorReading => {
  return (
    data &&
    typeof data.id === 'number' &&
    typeof data.ts === 'string'
  );
};

// Validate device structure
export const isValidDevice = (data: any): data is Device => {
  return (
    data &&
    typeof data.id === 'number' &&
    typeof data.device_id === 'string' &&
    typeof data.device_name === 'string' &&
    typeof data.location === 'string' &&
    (data.status === 'active' || data.status === 'inactive') &&
    typeof data.last_seen === 'string' &&
    typeof data.created_at === 'string'
  );
};

// Validate alert structure
export const isValidAlert = (data: any): data is Alert => {
  return (
    data &&
    typeof data.id === 'number' &&
    typeof data.device_id === 'string' &&
    typeof data.alert_type === 'string' &&
    ['low', 'medium', 'high', 'critical'].includes(data.severity) &&
    typeof data.message === 'string' &&
    typeof data.value === 'number' &&
    typeof data.threshold === 'number' &&
    typeof data.is_resolved === 'boolean' &&
    typeof data.created_at === 'string'
  );
};

// Validate stats structure
export const isValidStats = (data: any): data is Stats => {
  return (
    data &&
    typeof data.device_id === 'string' &&
    ['24h', '7d', '30d'].includes(data.period) &&
    data.stats &&
    typeof data.reading_count === 'number'
  );
};

// Validate array of sensor readings
export const isValidSensorReadingArray = (data: any): data is SensorReading[] => {
  return Array.isArray(data) && data.every(isValidSensorReading);
};

// Validate array of devices
export const isValidDeviceArray = (data: any): data is Device[] => {
  return Array.isArray(data) && data.every(isValidDevice);
};

// Validate array of alerts
export const isValidAlertArray = (data: any): data is Alert[] => {
  return Array.isArray(data) && data.every(isValidAlert);
};

// Check if all metrics are within normal ranges
export const areAllMetricsNormal = (reading: SensorReading): boolean => {
  const { co2, co, dust } = reading;

  const co2Normal = co2 === null || co2 <= 800;
  const coNormal = co === null || co <= 4;
  const dustNormal = dust === null || dust <= 35;

  return co2Normal && coNormal && dustNormal;
};

// Check if any metric exceeds threshold
export const hasAnyMetricExceeded = (reading: SensorReading): boolean => {
  return !areAllMetricsNormal(reading);
};
