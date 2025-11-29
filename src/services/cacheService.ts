import AsyncStorage from '@react-native-async-storage/async-storage';
import { CacheEntry } from '../types';

// Cache keys
const CACHE_KEYS = {
  SENSOR_DATA: 'cache_sensor_data',
  DEVICES: 'cache_devices',
  ALERTS: 'cache_alerts',
  STATS: 'cache_stats',
  HISTORY: 'cache_history',
};

// Default cache expiration time (5 minutes)
const DEFAULT_CACHE_EXPIRATION = 5 * 60 * 1000;

class CacheService {
  // Save data to cache
  async set<T>(key: string, data: T, expirationMs: number = DEFAULT_CACHE_EXPIRATION): Promise<void> {
    try {
      const cacheEntry: CacheEntry<T> = {
        data,
        timestamp: Date.now(),
        expiresAt: Date.now() + expirationMs,
      };

      await AsyncStorage.setItem(key, JSON.stringify(cacheEntry));
    } catch (error) {
      console.error('Cache set error:', error);
      throw new Error('Failed to save to cache');
    }
  }

  // Get data from cache
  async get<T>(key: string): Promise<T | null> {
    try {
      const cached = await AsyncStorage.getItem(key);
      
      if (!cached) {
        return null;
      }

      const cacheEntry: CacheEntry<T> = JSON.parse(cached);

      // Check if cache has expired
      if (Date.now() > cacheEntry.expiresAt) {
        await this.remove(key);
        return null;
      }

      return cacheEntry.data;
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  // Check if cache exists and is valid
  async has(key: string): Promise<boolean> {
    try {
      const cached = await AsyncStorage.getItem(key);
      
      if (!cached) {
        return false;
      }

      const cacheEntry: CacheEntry<any> = JSON.parse(cached);
      
      // Check if expired
      if (Date.now() > cacheEntry.expiresAt) {
        await this.remove(key);
        return false;
      }

      return true;
    } catch (error) {
      return false;
    }
  }

  // Remove specific cache entry
  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error('Cache remove error:', error);
    }
  }

  // Clear all cache
  async clearAll(): Promise<void> {
    try {
      const keys = Object.values(CACHE_KEYS);
      await AsyncStorage.multiRemove(keys);
    } catch (error) {
      console.error('Cache clear error:', error);
    }
  }

  // Get cache timestamp
  async getTimestamp(key: string): Promise<number | null> {
    try {
      const cached = await AsyncStorage.getItem(key);
      
      if (!cached) {
        return null;
      }

      const cacheEntry: CacheEntry<any> = JSON.parse(cached);
      return cacheEntry.timestamp;
    } catch (error) {
      return null;
    }
  }
}

// Export singleton instance and cache keys
export const cacheService = new CacheService();
export { CACHE_KEYS };
export default cacheService;
