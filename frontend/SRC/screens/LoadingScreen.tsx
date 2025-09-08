//Pantalla de carga se muestra mientras se realiza una accion
import React from "react";
import {
    View,
    Text,
    ActivityIndicator,
    StyleSheet,
} from "react-native";

//Componentes de pantalla de carga
const LoadingScreen: React.FC = () => {
    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.logo}>📱</Text>
                <Text style={styles.appName}>Gestión de Productos</Text>
                <Text style={styles.subtitle}>Sistema de administración</Text>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#007AFF" />
                    <Text style={styles.loadingText}>Cargando...</Text>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        alignItems: 'center',
        padding: 20,
    },
    logo: {
        fontSize: 60,
        marginBottom: 20,
    },
    appName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        marginBottom: 40,
    },
    loadingContainer: {
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#666',
    },
});

export default LoadingScreen;
