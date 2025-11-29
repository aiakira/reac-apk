import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppConfig } from '../types';

// Configuration keys
const CONFIG_KEYS = {
  REFRESH_INTERVAL: 'config_refresh_interval',
  ENABLE_NOTIFICATIONS: 'config_enable_notifications',
};

// Default configuration
const DEFAULT_CONFIG: AppConfig = {
  apiBaseUrl: '', // Not used anymore - using Supabase directly
  refreshInterval: 60000, // 60 seconds
  temperatureUnit: 'C',
  enableNotifications: false,
};

class ConfigService {
  // Validate URL format
  isValidUrl(url: string): boolean {
    try {
      const urlObj = new URL(url);
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch (error) {
      return false;
    }
  }



  // Get refresh interval
  async getRefreshInterval(): Promise<number> {
    try {
      const interval = await AsyncStorage.getItem(CONFIG_KEYS.REFRESH_INTERVAL);
      return interval ? parseInt(interval, 10) : DEFAULT_CONFIG.refreshInterval;
    } catch (error) {
      console.error('Error getting refresh interval:', error);
      return DEFAULT_CONFIG.refreshInterval;
    }
  }

  // Set refresh interval
  async setRefreshInterval(interval: number): Promise<void> {
    try {
      await AsyncStorage.setItem(CONFIG_KEYS.REFRESH_INTERVAL, interval.toString());
    } catch (error) {
      console.error('Error setting refresh interval:', error);
      throw new Error('Failed to save refresh interval');
    }
  }

  // Get temperature unit
  async getTemperatureUnit(): Promise<'C' | 'F'> {
    try {
      const unit = await AsyncStorage.getItem(CONFIG_KEYS.TEMPERATURE_UNIT);
      return (unit as 'C' | 'F') || DEFAULT_CONFIG.temperatureUnit;
    } catch (error) {
      console.error('Error getting temperature unit:', error);
      return DEFAULT_CONFIG.temperatureUnit;
    }
  }

  // Set temperature unit
  async setTemperatureUnit(unit: 'C' | 'F'): Promise<void> {
    try {
      await AsyncStorage.setItem(CONFIG_KEYS.TEMPERATURE_UNIT, unit);
    } catch (error) {
      console.error('Error setting temperature unit:', error);
      throw new Error('Failed to save temperature unit');
    }
  }

  // Get notifications enabled
  async getEnableNotifications(): Promise<boolean> {
    try {
      const enabled = await AsyncStorage.getItem(CONFIG_KEYS.ENABLE_NOTIFICATIONS);
      return enabled === 'true';
    } catch (error) {
      console.error('Error getting notifications setting:', error);
      return DEFAULT_CONFIG.enableNotifications;
    }
  }

  // Set notifications enabled
  async setEnableNotifications(enabled: boolean): Promise<void> {
    try {
      await AsyncStorage.setItem(CONFIG_KEYS.ENABLE_NOTIFICATIONS, enabled.toString());
    } catch (error) {
      console.error('Error setting notifications:', error);
      throw new Error('Failed to save notifications setting');
    }
  }

  // Get all configuration
  async getConfig(): Promise<AppConfig> {
    try {
      const [refreshInterval, temperatureUnit, enableNotifications] = await Promise.all([
        this.getRefreshInterval(),
        this.getTemperatureUnit(),
        this.getEnableNotifications(),
      ]);

      return {
        apiBaseUrl: '',
        refreshInterval,
        temperatureUnit,
        enableNotifications,
      };
    } catch (error) {
      console.error('Error getting config:', error);
      return DEFAULT_CONFIG;
    }
  }

  // Save all configuration
  async saveConfig(config: Partial<AppConfig>): Promise<void> {
    try {
      const promises: Promise<void>[] = [];

      if (config.refreshInterval !== undefined) {
        promises.push(this.setRefreshInterval(config.refreshInterval));
      }
      if (config.temperatureUnit !== undefined) {
        promises.push(this.setTemperatureUnit(config.temperatureUnit));
      }
      if (config.enableNotifications !== undefined) {
        promises.push(this.setEnableNotifications(config.enableNotifications));
      }

      await Promise.all(promises);
    } catch (error) {
      console.error('Error saving config:', error);
      throw new Error('Failed to save configuration');
    }
  }

  // Reset all configuration to defaults
  async resetConfig(): Promise<void> {
    try {
      await this.saveConfig(DEFAULT_CONFIG);
    } catch (error) {
      console.error('Error resetting config:', error);
      throw new Error('Failed to reset configuration');
    }
  }

  // Get default configuration
  getDefaultConfig(): AppConfig {
    return { ...DEFAULT_CONFIG };
  }
}

// Export singleton instance
export const configService = new ConfigService();
export { DEFAULT_CONFIG };
export default configService;
