import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { AuthProvider } from './SimpleAuthContext';
import ImprovedResponsiveLoginScreen from './ImprovedResponsiveLoginScreen';
import MobilePerfectDashboard from './MobilePerfectDashboard';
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
                    <Text style={styles.backButtonText}>← Volver a la App</Text>
                </TouchableOpacity>
                <TestBackendConnection />
            </View>
        );
    }

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <View style={styles.testButtonContainer}>
                    <TouchableOpacity 
                        style={styles.testButton}
                        onPress={() => setShowTest(true)}
                    >
                        <Text style={styles.testButtonText}>🔧 Probar Conexión</Text>
                    </TouchableOpacity>
                </View>
                <ImprovedResponsiveLoginScreen />
            </View>
        );
    }

    if (user) {
        return <MobilePerfectDashboard />;
    }

    return (
        <View style={styles.loginContainer}>
            <View style={styles.testButtonContainer}>
                <TouchableOpacity 
                    style={styles.testButton}
                    onPress={() => setShowTest(true)}
                >
                    <Text style={styles.testButtonText}>🔧 Probar Conexión</Text>
                </TouchableOpacity>
            </View>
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
    loadingContainer: {
        flex: 1,
        position: 'relative',
    },
    loginContainer: {
        flex: 1,
        position: 'relative',
    },
    testButtonContainer: {
        position: 'absolute',
        top: 100,
        left: 20,
        zIndex: 1000,
    },
    testButton: {
        backgroundColor: '#f59e0b',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 8,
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
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 8,
        zIndex: 1000,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    backButtonText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
    },
});
