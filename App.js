import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import TabNavigator from './src/navigation/TabNavigator';

// Error Boundary Component
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error('Error caught by boundary:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorTitle}>⚠️ Something went wrong</Text>
                    <Text style={styles.errorText}>{this.state.error?.toString()}</Text>
                    <Text style={styles.errorHint}>
                        Try restarting the app or check console for details
                    </Text>
                </View>
            );
        }

        return this.props.children;
    }
}

export default function App() {
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        // Simulate initialization
        const prepare = async () => {
            try {
                console.log('App initializing...');
                // Add any initialization logic here
                await new Promise(resolve => setTimeout(resolve, 1000));
                console.log('App ready!');
                setIsReady(true);
            } catch (error) {
                console.error('Error during initialization:', error);
                setIsReady(true); // Still show app even if init fails
            }
        };

        prepare();
    }, []);

    if (!isReady) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#3b82f6" />
                <Text style={styles.loadingText}>Loading...</Text>
            </View>
        );
    }

    return (
        <ErrorBoundary>
            <SafeAreaProvider>
                <NavigationContainer>
                    <StatusBar style="dark" backgroundColor="#e0f2fe" />
                    <TabNavigator />
                </NavigationContainer>
            </SafeAreaProvider>
        </ErrorBoundary>
    );
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#e0f2fe',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#64748b',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#e0f2fe',
        padding: 32,
    },
    errorTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#ef4444',
        marginBottom: 16,
    },
    errorText: {
        fontSize: 14,
        color: '#64748b',
        textAlign: 'center',
        marginBottom: 16,
    },
    errorHint: {
        fontSize: 12,
        color: '#94a3b8',
        textAlign: 'center',
    },
});
