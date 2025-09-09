import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { AuthProvider } from './SimpleAuthContext';
import ImprovedResponsiveLoginScreen from './ImprovedResponsiveLoginScreen';
import ResponsivePremiumDashboard from './ResponsivePremiumDashboard';
import TestBackendConnection from './TestBackendConnection';
import { useAuth } from './SimpleAuthContext';

const AppContent: React.FC = () => {
    const { user, loading } = useAuth();
    const [showTest, setShowTest] = useState(false);

    if (showTest) {
        return (
            <View style={styles.container}>
                <TouchableOpacity 
                    style={styles.backButton}
                    onPress={() => setShowTest(false)}
                >
                    <Text style={styles.backButtonText}>← Back to App</Text>
                </TouchableOpacity>
                <TestBackendConnection />
            </View>
        );
    }

    if (loading) {
        return (
            <View style={styles.container}>
                <TouchableOpacity 
                    style={styles.testButton}
                    onPress={() => setShowTest(true)}
                >
                    <Text style={styles.testButtonText}>🔧 Test Backend Connection</Text>
                </TouchableOpacity>
                <ImprovedResponsiveLoginScreen />
            </View>
        );
    }

    if (user) {
        return <ResponsivePremiumDashboard />;
    }

    return (
        <View style={styles.container}>
            <TouchableOpacity 
                style={styles.testButton}
                onPress={() => setShowTest(true)}
            >
                <Text style={styles.testButtonText}>🔧 Test Backend Connection</Text>
            </TouchableOpacity>
            <ImprovedResponsiveLoginScreen />
        </View>
    );
};

export default function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        position: 'relative',
    },
    testButton: {
        position: 'absolute',
        top: 100,
        left: 20,
        backgroundColor: '#f59e0b',
        padding: 10,
        borderRadius: 8,
        zIndex: 1000,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    testButtonText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '600',
    },
    backButton: {
        position: 'absolute',
        top: 50,
        left: 20,
        backgroundColor: '#6b7280',
        padding: 10,
        borderRadius: 8,
        zIndex: 1000,
    },
    backButtonText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
    },
});
