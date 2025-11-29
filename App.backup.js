import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import TabNavigator from './src/navigation/TabNavigator';
import apiService from './src/services/apiService';
import configService from './src/services/configService';
import { COLORS } from './src/utils/colorUtils';

export default function App() {
    const [isReady, setIsReady] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Initialize API service with saved configuration
        const initializeApp = async () => {
            try {
                console.log('Initializing app...');
                const apiUrl = await configService.getApiBaseUrl();
                apiService.setBaseURL(apiUrl);
                console.log('App initialized with API URL:', apiUrl);
                setIsReady(true);
            } catch (error) {
                console.error('Error initializing app:', error);
                setError(error.message);
                // Still set ready to true so app can load
                setIsReady(true);
            }
        };

        initializeApp();
    }, []);

    if (!isReady) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.PRIMARY} />
                <Text style={styles.loadingText}>Loading...</Text>
            </View>
        );
    }

    return (
        <SafeAreaProvider>
            <NavigationContainer>
                <StatusBar style="light" backgroundColor={COLORS.BACKGROUND} />
                <TabNavigator />
            </NavigationContainer>
        </SafeAreaProvider>
    );
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.BACKGROUND,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: COLORS.TEXT_PRIMARY,
    },
});
