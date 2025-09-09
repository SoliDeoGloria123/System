//Componente principal de la aplicacion
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import AdminDashboard from './AdminDashboard';
import CoordinatorDashboard from './CoordinatorDashboard';
import { API_CONFIG } from './config/api';
import storageService from './SRC/services/storage-simple';

export default function App() {
    console.log('App simple renderizando...');
    
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [userRole, setUserRole] = useState('');
    const [userData, setUserData] = useState(null);
    const [currentModule, setCurrentModule] = useState('');    const handleLogin = useCallback(async () => {
        if (!username || !password) {
            Alert.alert('Error', 'Por favor completa todos los campos');
            return;
        }
        
        const loginUrl = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.LOGIN}`;
        console.log('URL de login:', loginUrl);
        console.log('Base URL:', API_CONFIG.BASE_URL);

        try {
            const result = await fetch(loginUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, password }),
            });

            const data = await result.json();
            
            if (data.success && data.data) {
                setIsLoggedIn(true);
                setUserRole(data.data.user.role);
                setUserData(data.data.user);
                Alert.alert('Éxito', `¡Bienvenido ${data.data.user.firstName}!`);
                await storageService.setItem('token', data.data.token);
            } else {
                Alert.alert('Error', data.message || 'Credenciales incorrectas');
            }
        } catch (error) {
            console.error('Error en login:', error);
            Alert.alert('Error', 'Error de conexión con el servidor');
        }
    }, [username, password]);

    const handleLogout = useCallback(async () => {        setIsLoggedIn(false);
        setUsername('');
        setPassword('');
        setUserRole('');
        setUserData(null);
        setCurrentModule('');
        await storageService.removeItem('token');
    }, []);    const handleNavigateToModule = useCallback((module: string) => {
        setCurrentModule(module);
    }, []);    const handleBackToDashboard = useCallback(() => {
        setCurrentModule('');
    }, []);

    // Dashboard principal después del login
    if (isLoggedIn) {
        if (userRole === 'admin') {
            return (
                <AdminDashboard
                    userData={userData}
                    onLogout={handleLogout}
                    onNavigate={handleNavigateToModule}
                    currentModule={currentModule}
                    onBack={handleBackToDashboard}
                />
            );
        } else if (userRole === 'coordinador') {
            return (
                <CoordinatorDashboard
                    userData={userData}
                    onLogout={handleLogout}
                    onNavigate={handleNavigateToModule}
                    currentModule={currentModule}
                    onBack={handleBackToDashboard}
                />
            );
        }
    }

    // Pantalla de login
    return (
        <View style={styles.container}>
            <Text style={styles.title}>🔐 Login</Text>
            <Text style={styles.subtitle}>Gestión de Productos</Text>
            
            <View style={styles.form}>
                <TextInput
                    style={styles.input}
                    placeholder="Usuario"
                    value={username}
                    onChangeText={setUsername}
                />
                
                <TextInput
                    style={styles.input}
                    placeholder="Contraseña"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />
                
                <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
                    <Text style={styles.buttonText}>Iniciar Sesión</Text>
                </TouchableOpacity>
            </View>
            
            <View style={styles.credentialsContainer}>
                <Text style={styles.credentialsTitle}>Credenciales de prueba:</Text>
                <Text style={styles.credentialItem}>👑 admin / admin123 (Administrador)</Text>
                <Text style={styles.credentialItem}>👥 coordinador / coord123 (Coordinador)</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 20,
        backgroundColor: '#f0f8ff',
    },
    title: {
        fontSize: 32,
        textAlign: 'center',
        marginBottom: 10,
        fontWeight: 'bold',
        color: '#333',
    },
    subtitle: {
        fontSize: 18,
        textAlign: 'center',
        marginBottom: 40,
        color: '#666',
    },
    form: {
        marginBottom: 30,
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        padding: 15,
        marginBottom: 15,
        borderRadius: 8,
        backgroundColor: '#fff',
        fontSize: 16,
    },
    loginButton: {
        backgroundColor: '#007AFF',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    credentialsContainer: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    credentialsTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#333',
        textAlign: 'center',
    },
    credentialItem: {
        fontSize: 14,
        color: '#666',
        marginBottom: 5,
        textAlign: 'center',
    },
});
