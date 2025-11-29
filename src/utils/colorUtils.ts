// Glassmorphism Color Theme - Light & Vibrant
export const COLORS = {
  // AQI Colors
  AQI_GOOD: '#10b981', // Green
  AQI_MODERATE: '#f59e0b', // Yellow
  AQI_UNHEALTHY_SENSITIVE: '#f97316', // Orange
  AQI_UNHEALTHY: '#ef4444', // Red
  AQI_VERY_UNHEALTHY: '#a855f7', // Purple

  // Status Colors
  STATUS_ACTIVE: '#10b981', // Green
  STATUS_INACTIVE: '#94a3b8', // Gray
  STATUS_WARNING: '#f59e0b', // Yellow/Orange
  STATUS_ERROR: '#ef4444', // Red

  // Glassmorphism UI Colors
  BACKGROUND: '#e0f2fe', // Light sky blue
  BACKGROUND_GRADIENT_START: '#dbeafe', // Light blue
  BACKGROUND_GRADIENT_END: '#e0e7ff', // Light indigo
  
  CARD_BACKGROUND: 'rgba(255, 255, 255, 0.7)', // White with transparency
  CARD_BORDER: 'rgba(255, 255, 255, 0.3)', // Light border
  CARD_SHADOW: 'rgba(0, 0, 0, 0.1)', // Subtle shadow
  
  PRIMARY: '#3b82f6', // Bright blue
  PRIMARY_LIGHT: '#60a5fa', // Light blue
  ACCENT: '#8b5cf6', // Purple accent
  
  TEXT_PRIMARY: '#1e293b', // Dark slate
  TEXT_SECONDARY: '#64748b', // Medium slate
  TEXT_LIGHT: '#94a3b8', // Light slate
  
  BORDER: 'rgba(148, 163, 184, 0.2)', // Transparent border
  
  // Glass effect colors
  GLASS_WHITE: 'rgba(255, 255, 255, 0.8)',
  GLASS_LIGHT: 'rgba(255, 255, 255, 0.6)',
  GLASS_MEDIUM: 'rgba(255, 255, 255, 0.4)',
  GLASS_DARK: 'rgba(255, 255, 255, 0.2)',

  // Alert Severity Colors
  SEVERITY_LOW: '#10b981',
  SEVERITY_MEDIUM: '#f59e0b',
  SEVERITY_HIGH: '#f97316',
  SEVERITY_CRITICAL: '#ef4444',
};

// Get AQI color based on value
export const getAQIColor = (aqi: number | null): string => {
  if (aqi === null) return COLORS.TEXT_SECONDARY;
  
  if (aqi <= 50) return COLORS.AQI_GOOD;
  if (aqi <= 100) return COLORS.AQI_MODERATE;
  if (aqi <= 150) return COLORS.AQI_UNHEALTHY_SENSITIVE;
  if (aqi <= 200) return COLORS.AQI_UNHEALTHY;
  return COLORS.AQI_VERY_UNHEALTHY;
};

// Get AQI status text
export const getAQIStatus = (aqi: number | null): string => {
  if (aqi === null) return 'Unknown';
  
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
};

// Get status color
export const getStatusColor = (status: 'active' | 'inactive' | 'warning' | 'error'): string => {
  switch (status) {
    case 'active':
      return COLORS.STATUS_ACTIVE;
    case 'inactive':
      return COLORS.STATUS_INACTIVE;
    case 'warning':
      return COLORS.STATUS_WARNING;
    case 'error':
      return COLORS.STATUS_ERROR;
    default:
      return COLORS.TEXT_SECONDARY;
  }
};

// Get severity color
export const getSeverityColor = (severity: 'low' | 'medium' | 'high' | 'critical'): string => {
  switch (severity) {
    case 'low':
      return COLORS.SEVERITY_LOW;
    case 'medium':
      return COLORS.SEVERITY_MEDIUM;
    case 'high':
      return COLORS.SEVERITY_HIGH;
    case 'critical':
      return COLORS.SEVERITY_CRITICAL;
    default:
      return COLORS.TEXT_SECONDARY;
  }
};

// Check if metric exceeds threshold
export const isMetricWarning = (metric: string, value: number | null): boolean => {
  if (value === null) return false;

  switch (metric) {
    case 'co2':
      return value > 800; // CO2 warning threshold (ppm)
    case 'co':
      return value > 4; // CO warning threshold (ppm)
    case 'dust':
      return value > 35; // Dust warning threshold (µg/m³)
    default:
      return false;
  }
};

// Get metric color based on value and thresholds
export const getMetricColor = (metric: string, value: number | null): string => {
  if (value === null) return COLORS.TEXT_SECONDARY;

  if (isMetricWarning(metric, value)) {
    return COLORS.STATUS_WARNING;
  }

  return COLORS.STATUS_ACTIVE;
};
