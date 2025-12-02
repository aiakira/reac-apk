import { SensorReading } from '../types';

export type AQILevel = 'good' | 'moderate' | 'unhealthy_sensitive' | 'unhealthy' | 'very_unhealthy' | 'hazardous';

export interface AQIResult {
  score: number;
  level: AQILevel;
  color: string;
  label: string;
  description: string;
}

// Calculate AQI based on PM2.5, CO2, and CO levels
export const calculateAQI = (reading: SensorReading): AQIResult => {
  let maxAQI = 0;
  
  // PM2.5 AQI calculation (US EPA standard)
  if (reading.pm25 !== null) {
    const pm25 = reading.pm25;
    let pm25AQI = 0;
    
    if (pm25 <= 12) {
      pm25AQI = (50 / 12) * pm25;
    } else if (pm25 <= 35.4) {
      pm25AQI = 50 + ((100 - 50) / (35.4 - 12.1)) * (pm25 - 12.1);
    } else if (pm25 <= 55.4) {
      pm25AQI = 100 + ((150 - 100) / (55.4 - 35.5)) * (pm25 - 35.5);
    } else if (pm25 <= 150.4) {
      pm25AQI = 150 + ((200 - 150) / (150.4 - 55.5)) * (pm25 - 55.5);
    } else if (pm25 <= 250.4) {
      pm25AQI = 200 + ((300 - 200) / (250.4 - 150.5)) * (pm25 - 150.5);
    } else {
      pm25AQI = 300 + ((500 - 300) / (500 - 250.5)) * (pm25 - 250.5);
    }
    
    maxAQI = Math.max(maxAQI, pm25AQI);
  }
  
  // CO2 contribution (simplified scale)
  if (reading.co2 !== null) {
    const co2 = reading.co2;
    let co2AQI = 0;
    
    if (co2 <= 400) {
      co2AQI = 0;
    } else if (co2 <= 1000) {
      co2AQI = ((co2 - 400) / 600) * 50;
    } else if (co2 <= 2000) {
      co2AQI = 50 + ((co2 - 1000) / 1000) * 100;
    } else {
      co2AQI = 150 + ((co2 - 2000) / 3000) * 150;
    }
    
    maxAQI = Math.max(maxAQI, co2AQI);
  }
  
  // CO contribution (ppm to AQI)
  if (reading.co !== null) {
    const co = reading.co;
    let coAQI = 0;
    
    if (co <= 4.4) {
      coAQI = (50 / 4.4) * co;
    } else if (co <= 9.4) {
      coAQI = 50 + ((100 - 50) / (9.4 - 4.5)) * (co - 4.5);
    } else if (co <= 12.4) {
      coAQI = 100 + ((150 - 100) / (12.4 - 9.5)) * (co - 9.5);
    } else if (co <= 15.4) {
      coAQI = 150 + ((200 - 150) / (15.4 - 12.5)) * (co - 12.5);
    } else {
      coAQI = 200 + ((300 - 200) / (30 - 15.5)) * (co - 15.5);
    }
    
    maxAQI = Math.max(maxAQI, coAQI);
  }
  
  const score = Math.round(maxAQI);
  
  // Determine level and color
  if (score <= 50) {
    return {
      score,
      level: 'good',
      color: '#10b981',
      label: 'Good',
      description: 'Air quality is satisfactory',
    };
  } else if (score <= 100) {
    return {
      score,
      level: 'moderate',
      color: '#f59e0b',
      label: 'Moderate',
      description: 'Air quality is acceptable',
    };
  } else if (score <= 150) {
    return {
      score,
      level: 'unhealthy_sensitive',
      color: '#f97316',
      label: 'Unhealthy for Sensitive Groups',
      description: 'Sensitive people should reduce outdoor activity',
    };
  } else if (score <= 200) {
    return {
      score,
      level: 'unhealthy',
      color: '#ef4444',
      label: 'Unhealthy',
      description: 'Everyone may experience health effects',
    };
  } else if (score <= 300) {
    return {
      score,
      level: 'very_unhealthy',
      color: '#dc2626',
      label: 'Very Unhealthy',
      description: 'Health alert: everyone may experience serious effects',
    };
  } else {
    return {
      score,
      level: 'hazardous',
      color: '#991b1b',
      label: 'Hazardous',
      description: 'Health warning of emergency conditions',
    };
  }
};

// Get AQI color for a specific score
export const getAQIColor = (score: number): string => {
  if (score <= 50) return '#10b981';
  if (score <= 100) return '#f59e0b';
  if (score <= 150) return '#f97316';
  if (score <= 200) return '#ef4444';
  if (score <= 300) return '#dc2626';
  return '#991b1b';
};

// Get AQI label for a specific score
export const getAQILabel = (score: number): string => {
  if (score <= 50) return 'Good';
  if (score <= 100) return 'Moderate';
  if (score <= 150) return 'Unhealthy for Sensitive';
  if (score <= 200) return 'Unhealthy';
  if (score <= 300) return 'Very Unhealthy';
  return 'Hazardous';
};
