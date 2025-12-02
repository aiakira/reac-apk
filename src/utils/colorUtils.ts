// Modern Vibrant Color Theme - Colorful & Eye-catching
export const COLORS = {
  // AQI Colors - More vibrant
  AQI_GOOD: '#00d9a3', // Bright teal green
  AQI_MODERATE: '#ffc107', // Bright yellow
  AQI_UNHEALTHY_SENSITIVE: '#ff9800', // Vibrant orange
  AQI_UNHEALTHY: '#ff5252', // Bright red
  AQI_VERY_UNHEALTHY: '#b388ff', // Bright purple

  // Status Colors - More saturated
  STATUS_ACTIVE: '#00e676', // Neon green
  STATUS_INACTIVE: '#90a4ae', // Cool gray
  STATUS_WARNING: '#ffab00', // Amber
  STATUS_ERROR: '#ff5252', // Bright red

  // Modern UI Colors with gradients
  BACKGROUND: '#f0f4ff', // Very light blue-purple
  BACKGROUND_GRADIENT_START: '#e3f2fd', // Light blue
  BACKGROUND_GRADIENT_END: '#f3e5f5', // Light purple
  
  CARD_BACKGROUND: 'rgba(255, 255, 255, 0.85)', // More opaque white
  CARD_BORDER: 'rgba(139, 92, 246, 0.15)', // Purple tint border
  CARD_SHADOW: 'rgba(139, 92, 246, 0.08)', // Purple shadow
  
  PRIMARY: '#6366f1', // Vibrant indigo
  PRIMARY_LIGHT: '#818cf8', // Light indigo
  ACCENT: '#ec4899', // Hot pink accent
  
  TEXT_PRIMARY: '#1e1b4b', // Deep indigo
  TEXT_SECONDARY: '#6366f1', // Indigo
  TEXT_LIGHT: '#a5b4fc', // Light indigo
  
  BORDER: 'rgba(139, 92, 246, 0.12)', // Purple transparent border
  
  // Glass effect colors with color tints
  GLASS_WHITE: 'rgba(255, 255, 255, 0.9)',
  GLASS_LIGHT: 'rgba(255, 255, 255, 0.75)',
  GLASS_MEDIUM: 'rgba(255, 255, 255, 0.5)',
  GLASS_DARK: 'rgba(255, 255, 255, 0.3)',

  // Alert Severity Colors - More vibrant
  SEVERITY_LOW: '#00e676',
  SEVERITY_MEDIUM: '#ffab00',
  SEVERITY_HIGH: '#ff6d00',
  SEVERITY_CRITICAL: '#ff1744',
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
