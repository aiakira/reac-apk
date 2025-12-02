import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Switch,
  Modal,
  Linking,
} from 'react-native';
import { COLORS } from '../utils/colorUtils';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Settings: React.FC = () => {
  const [enableNotifications, setEnableNotifications] = useState<boolean>(false);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [refreshInterval, setRefreshInterval] = useState<number>(10); // seconds
  const [showIntervalModal, setShowIntervalModal] = useState<boolean>(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const notifications = await AsyncStorage.getItem('enableNotifications');
      const refresh = await AsyncStorage.getItem('autoRefresh');
      const interval = await AsyncStorage.getItem('refreshInterval');

      if (notifications !== null) setEnableNotifications(JSON.parse(notifications));
      if (refresh !== null) setAutoRefresh(JSON.parse(refresh));
      if (interval !== null) setRefreshInterval(parseInt(interval));
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  // Auto-save when settings change
  const saveSettings = async () => {
    try {
      await AsyncStorage.setItem('enableNotifications', JSON.stringify(enableNotifications));
      await AsyncStorage.setItem('autoRefresh', JSON.stringify(autoRefresh));
      await AsyncStorage.setItem('refreshInterval', refreshInterval.toString());
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  // Auto-save whenever settings change
  useEffect(() => {
    saveSettings();
  }, [enableNotifications, autoRefresh, refreshInterval]);

  const handleClearCache = () => {
    Alert.alert(
      '⚠️ Clear Cache',
      'Are you sure you want to clear all cached data? The app may need to reload data from the server.',
      [
        { 
          text: 'Cancel', 
          style: 'cancel',
          onPress: () => console.log('Cache clear cancelled')
        },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              // Clear cache logic here
              await AsyncStorage.removeItem('SENSOR_DATA');
              await AsyncStorage.removeItem('SENSOR_DATA_TIMESTAMP');
              
              Alert.alert(
                '✅ Success', 
                'Cache cleared successfully. Data will be refreshed on next load.',
                [{ text: 'OK' }]
              );
            } catch (error) {
              Alert.alert('Error', 'Failed to clear cache. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleRefreshIntervalChange = (interval: number) => {
    setRefreshInterval(interval);
    setShowIntervalModal(false);
    Alert.alert(
      '✅ Saved',
      `Auto-refresh interval set to ${interval} seconds`,
      [{ text: 'OK' }]
    );
  };

  const handleDeveloperPress = () => {
    Alert.alert(
      'Developer Info',
      'Andi Ahmad Fadhil Azhary\n\nWould you like to connect?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Instagram', 
          onPress: () => {
            Linking.openURL('https://www.instagram.com/41ai.ai?igsh=MThlcmIwZm53d3V3MA==');
          }
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>Manage your app preferences</Text>
        </View>

        {/* System Status Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 System Status</Text>
          
          <View style={styles.statusCard}>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Last Updated</Text>
              <Text style={styles.statusValue}>Just now</Text>
            </View>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Data Status</Text>
              <Text style={[styles.statusValue, { color: COLORS.STATUS_ACTIVE }]}>
                ✓ Current
              </Text>
            </View>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Connection</Text>
              <Text style={[styles.statusValue, { color: COLORS.STATUS_ACTIVE }]}>
                ✓ Online
              </Text>
            </View>
          </View>
        </View>

        {/* App Settings Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📱 App Preferences</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Notifications</Text>
              <Text style={styles.settingDescription}>
                Get alerts for air quality issues
              </Text>
            </View>
            <Switch
              value={enableNotifications}
              onValueChange={setEnableNotifications}
              trackColor={{ false: '#cbd5e1', true: COLORS.PRIMARY }}
              thumbColor={'#ffffff'}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Auto Refresh</Text>
              <Text style={styles.settingDescription}>
                Update data every {refreshInterval} seconds
              </Text>
            </View>
            <Switch
              value={autoRefresh}
              onValueChange={setAutoRefresh}
              trackColor={{ false: '#cbd5e1', true: COLORS.PRIMARY }}
              thumbColor={'#ffffff'}
            />
          </View>

          {autoRefresh && (
            <TouchableOpacity
              style={styles.settingRowClickable}
              onPress={() => setShowIntervalModal(true)}
            >
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>Refresh Interval</Text>
                <Text style={styles.settingDescription}>
                  Choose how often to update data
                </Text>
              </View>
              <Text style={styles.settingValue}>{refreshInterval}s</Text>
            </TouchableOpacity>
          )}


        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ℹ️ About</Text>
          
          <View style={styles.aboutCard}>
            <View style={styles.aboutRow}>
              <Text style={styles.aboutLabel}>App Name</Text>
              <Text style={styles.aboutValue}>Air Quality Monitor</Text>
            </View>
            <View style={styles.aboutRow}>
              <Text style={styles.aboutLabel}>Version</Text>
              <Text style={styles.aboutValue}>2.0.0</Text>
            </View>
            <TouchableOpacity 
              style={styles.aboutRow}
              onPress={handleDeveloperPress}
            >
              <Text style={styles.aboutLabel}>Developer</Text>
              <Text style={[styles.aboutValue, styles.aboutValueClickable]}>
                Andi Ahmad Fadhil Azhary →
              </Text>
            </TouchableOpacity>
            <View style={styles.aboutRow}>
              <Text style={styles.aboutLabel}>Database</Text>
              <Text style={styles.aboutValue}>Supabase</Text>
            </View>
            <View style={styles.aboutRow}>
              <Text style={styles.aboutLabel}>Framework</Text>
              <Text style={styles.aboutValue}>React Native (Expo)</Text>
            </View>
          </View>
        </View>

      </ScrollView>

      {/* Refresh Interval Modal */}
      <Modal
        visible={showIntervalModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowIntervalModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Refresh Interval</Text>
            <Text style={styles.modalSubtitle}>
              Choose how often the app should update data
            </Text>

            {[5, 10, 30, 60].map((interval) => (
              <TouchableOpacity
                key={interval}
                style={[
                  styles.modalOption,
                  refreshInterval === interval && styles.modalOptionSelected
                ]}
                onPress={() => handleRefreshIntervalChange(interval)}
              >
                <Text style={[
                  styles.modalOptionText,
                  refreshInterval === interval && styles.modalOptionTextSelected
                ]}>
                  {interval} seconds
                </Text>
                {refreshInterval === interval && (
                  <Text style={styles.modalOptionCheck}>✓</Text>
                )}
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.modalCancelButton}
              onPress={() => setShowIntervalModal(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  subtitle: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
  },
  section: {
    padding: 20,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: COLORS.CARD_BACKGROUND,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    shadowColor: 'rgba(139, 92, 246, 0.3)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 12,
    color: COLORS.TEXT_SECONDARY,
  },

  aboutCard: {
    backgroundColor: COLORS.CARD_BACKGROUND,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    shadowColor: 'rgba(139, 92, 246, 0.3)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },
  aboutLabel: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
  },
  aboutValue: {
    fontSize: 14,
    color: COLORS.TEXT_PRIMARY,
    fontWeight: '600',
  },

  settingRowClickable: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: COLORS.CARD_BACKGROUND,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    shadowColor: 'rgba(139, 92, 246, 0.3)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  settingValue: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.PRIMARY,
  },
  aboutValueClickable: {
    color: COLORS.PRIMARY,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: 24,
    textAlign: 'center',
  },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: COLORS.BORDER,
  },
  modalOptionSelected: {
    backgroundColor: COLORS.PRIMARY + '20',
    borderColor: COLORS.PRIMARY,
  },
  modalOptionText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
  },
  modalOptionTextSelected: {
    color: COLORS.PRIMARY,
  },
  modalOptionCheck: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.PRIMARY,
  },
  modalCancelButton: {
    marginTop: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.TEXT_SECONDARY,
  },
  statusCard: {
    backgroundColor: COLORS.CARD_BACKGROUND,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    shadowColor: 'rgba(139, 92, 246, 0.3)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },
  statusLabel: {
    fontSize: 14,
    color: COLORS.TEXT_SECONDARY,
    fontWeight: '500',
  },
  statusValue: {
    fontSize: 14,
    color: COLORS.TEXT_PRIMARY,
    fontWeight: '600',
  },
});

export default Settings;
