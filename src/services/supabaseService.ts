import { supabase } from './supabaseClient';
import { SensorReading } from '../types';
import { RealtimeChannel } from '@supabase/supabase-js';

class SupabaseService {
  private realtimeChannel: RealtimeChannel | null = null;
  // Get latest sensor reading
  async getLatest(): Promise<SensorReading | null> {
    try {
      const { data, error } = await supabase
        .from('sensor_data')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(1)
        .single();

      if (error) {
        // If no rows found, return null instead of throwing
        if (error.code === 'PGRST116') {
          console.log('No sensor data found in database');
          return null;
        }
        console.error('Supabase error:', error);
        throw error;
      }
      
      return data;
    } catch (error: any) {
      console.error('Error fetching latest data:', error);
      // Log more details for debugging
      if (error?.message) {
        console.error('Error message:', error.message);
      }
      if (error?.details) {
        console.error('Error details:', error.details);
      }
      throw error;
    }
  }

  // Get history data
  async getHistory(limit: number = 50): Promise<SensorReading[]> {
    try {
      const { data, error } = await supabase
        .from('sensor_data')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching history:', error);
      throw error;
    }
  }

  // Get history by time range
  async getHistoryByTimeRange(hours: number): Promise<SensorReading[]> {
    try {
      const now = new Date();
      const past = new Date(now.getTime() - hours * 60 * 60 * 1000);

      const { data, error } = await supabase
        .from('sensor_data')
        .select('*')
        .gte('timestamp', past.toISOString())
        .order('timestamp', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching history by time range:', error);
      throw error;
    }
  }

  // Get daily averages (for weekly/monthly view)
  async getDailyAverages(days: number): Promise<SensorReading[]> {
    try {
      const now = new Date();
      const past = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

      const { data, error } = await supabase
        .from('sensor_data')
        .select('*')
        .gte('timestamp', past.toISOString())
        .order('timestamp', { ascending: true });

      if (error) throw error;
      if (!data || data.length === 0) return [];

      // Group by date and calculate averages
      const dailyData: { [key: string]: SensorReading[] } = {};
      
      data.forEach((reading) => {
        const date = new Date(reading.timestamp).toISOString().split('T')[0];
        if (!dailyData[date]) {
          dailyData[date] = [];
        }
        dailyData[date].push(reading);
      });

      // Calculate averages for each day
      const averages: SensorReading[] = Object.keys(dailyData).map((date) => {
        const readings = dailyData[date];
        const avgCo = readings.reduce((sum, r) => sum + (r.co || 0), 0) / readings.length;
        const avgCo2 = readings.reduce((sum, r) => sum + (r.co2 || 0), 0) / readings.length;
        const avgPm25 = readings.reduce((sum, r) => sum + (r.pm25 || 0), 0) / readings.length;

        return {
          id: readings[0].id,
          co: Math.round(avgCo * 10) / 10,
          co2: Math.round(avgCo2 * 10) / 10,
          pm25: Math.round(avgPm25 * 10) / 10,
          timestamp: date + 'T12:00:00Z', // Use noon as representative time
        };
      });

      return averages;
    } catch (error) {
      console.error('Error fetching daily averages:', error);
      throw error;
    }
  }

  // Get monthly averages
  async getMonthlyAverages(months: number = 1): Promise<SensorReading[]> {
    try {
      const now = new Date();
      const past = new Date(now.getTime() - months * 30 * 24 * 60 * 60 * 1000);

      const { data, error } = await supabase
        .from('sensor_data')
        .select('*')
        .gte('timestamp', past.toISOString())
        .order('timestamp', { ascending: true });

      if (error) throw error;
      if (!data || data.length === 0) return [];

      // Group by month and calculate averages
      const monthlyData: { [key: string]: SensorReading[] } = {};
      
      data.forEach((reading) => {
        const date = new Date(reading.timestamp);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = [];
        }
        monthlyData[monthKey].push(reading);
      });

      // Calculate averages for each month
      const averages: SensorReading[] = Object.keys(monthlyData).map((monthKey) => {
        const readings = monthlyData[monthKey];
        const avgCo = readings.reduce((sum, r) => sum + (r.co || 0), 0) / readings.length;
        const avgCo2 = readings.reduce((sum, r) => sum + (r.co2 || 0), 0) / readings.length;
        const avgPm25 = readings.reduce((sum, r) => sum + (r.pm25 || 0), 0) / readings.length;

        return {
          id: readings[0].id,
          co: Math.round(avgCo * 10) / 10,
          co2: Math.round(avgCo2 * 10) / 10,
          pm25: Math.round(avgPm25 * 10) / 10,
          timestamp: monthKey + '-15T12:00:00Z', // Use mid-month as representative time
        };
      });

      return averages;
    } catch (error) {
      console.error('Error fetching monthly averages:', error);
      throw error;
    }
  }

  // Insert new sensor reading (optional, jika perlu insert dari mobile)
  async insertReading(co: number, co2: number, pm25: number): Promise<SensorReading | null> {
    try {
      const { data, error } = await supabase
        .from('sensor_data')
        .insert([{ co, co2, pm25 }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error inserting reading:', error);
      throw error;
    }
  }

  // Get statistics
  async getStatistics(): Promise<{
    avgCo: number;
    avgCo2: number;
    avgPm25: number;
    maxCo: number;
    maxCo2: number;
    maxPm25: number;
    count: number;
  } | null> {
    try {
      const { data, error } = await supabase
        .from('sensor_data')
        .select('co, co2, pm25');

      if (error) throw error;
      if (!data || data.length === 0) return null;

      const stats = {
        avgCo: data.reduce((sum, r) => sum + (r.co || 0), 0) / data.length,
        avgCo2: data.reduce((sum, r) => sum + (r.co2 || 0), 0) / data.length,
        avgPm25: data.reduce((sum, r) => sum + (r.pm25 || 0), 0) / data.length,
        maxCo: Math.max(...data.map(r => r.co || 0)),
        maxCo2: Math.max(...data.map(r => r.co2 || 0)),
        maxPm25: Math.max(...data.map(r => r.pm25 || 0)),
        count: data.length,
      };

      return stats;
    } catch (error) {
      console.error('Error fetching statistics:', error);
      throw error;
    }
  }

  // Subscribe to realtime updates
  subscribeToSensorData(
    onInsert: (payload: SensorReading) => void,
    onUpdate?: (payload: SensorReading) => void,
    onDelete?: (payload: any) => void
  ): RealtimeChannel {
    console.log('Setting up realtime subscription...');
    
    // Unsubscribe from previous channel if exists
    if (this.realtimeChannel) {
      this.unsubscribeFromSensorData();
    }

    // Create new channel
    this.realtimeChannel = supabase
      .channel('sensor_data_changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'sensor_data',
        },
        (payload) => {
          console.log('Realtime INSERT:', payload);
          onInsert(payload.new as SensorReading);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'sensor_data',
        },
        (payload) => {
          console.log('Realtime UPDATE:', payload);
          if (onUpdate) {
            onUpdate(payload.new as SensorReading);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'sensor_data',
        },
        (payload) => {
          console.log('Realtime DELETE:', payload);
          if (onDelete) {
            onDelete(payload.old);
          }
        }
      )
      .subscribe((status) => {
        console.log('Realtime subscription status:', status);
      });

    return this.realtimeChannel;
  }

  // Unsubscribe from realtime updates
  unsubscribeFromSensorData(): void {
    if (this.realtimeChannel) {
      console.log('Unsubscribing from realtime...');
      supabase.removeChannel(this.realtimeChannel);
      this.realtimeChannel = null;
    }
  }
}

export const supabaseService = new SupabaseService();
export default supabaseService;
