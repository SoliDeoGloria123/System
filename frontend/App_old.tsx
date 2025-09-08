//Componente principal de la aplicacion
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import AdminDashboard from './AdminDashboard';
import CoordinatorDashboard from './CoordinatorDashboard';

export default function App() {
    console.log('App simple renderizando...');
    
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [userRole, setUserRole] = useState('');
    const [userData, setUserData] = useState(null);
    const [currentModule, setCurrentModule] = useState('');

    const handleLogin = async () => {
        if (!username || !password) {
            Alert.alert('Error', 'Por favor completa todos los campos');
            return;
        }

        try {
            const result = await fetch('http://localhost:5000/api/auth/login', {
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
                localStorage.setItem('token', data.data.token);
            } else {
                Alert.alert('Error', data.message || 'Credenciales incorrectas');
            }
        } catch (error) {
            console.error('Error en login:', error);
            Alert.alert('Error', 'Error de conexión con el servidor');
        }
    };

    const handleLogout = () => {
        setIsLoggedIn(false);
        setUsername('');
        setPassword('');
        setUserRole('');
        setUserData(null);
        setCurrentModule('');
        localStorage.removeItem('token');
    };    const handleNavigateToModule = (module: string) => {
        setCurrentModule(module);
    };

    const handleBackToDashboard = () => {
        setCurrentModule('');
    };

    // Si hay un módulo seleccionado, mostrar mensaje temporal
    if (isLoggedIn && currentModule) {
        return (
            <View style={styles.moduleContainer}>
                <Text style={styles.moduleTitle}>
                    📋 Módulo: {currentModule.toUpperCase()}
                </Text>
                <Text style={styles.moduleSubtitle}>
                    {userRole === 'admin' ? '🔑 Acceso Completo (Admin)' : '👥 Acceso Limitado (Coordinador)'}
                </Text>
                
                <View style={styles.moduleContent}>
                    <Text style={styles.moduleText}>
                        🚧 Este módulo está en desarrollo
                    </Text>
                    <Text style={styles.moduleDescription}>
                        Aquí se implementarán las funcionalidades CRUD para {currentModule}
                    </Text>
                    
                    {userRole === 'admin' && (
                        <View style={styles.adminFeatures}>
                            <Text style={styles.featuresTitle}>Funcionalidades Admin:</Text>
                            <Text style={styles.featureItem}>✅ Crear</Text>
                            <Text style={styles.featureItem}>✅ Leer</Text>
                            <Text style={styles.featureItem}>✅ Actualizar</Text>
                            <Text style={styles.featureItem}>✅ Eliminar</Text>
                        </View>
                    )}
                    
                    {userRole === 'coordinador' && (
                        <View style={styles.coordinatorFeatures}>
                            <Text style={styles.featuresTitle}>Funcionalidades Coordinador:</Text>
                            <Text style={styles.featureItem}>✅ Crear</Text>
                            <Text style={styles.featureItem}>✅ Leer</Text>
                            <Text style={styles.featureItem}>✅ Actualizar</Text>
                            {currentModule === 'products' && (
                                <Text style={styles.featureItemDisabled}>❌ Eliminar (Solo Admin)</Text>
                            )}
                            {currentModule !== 'products' && (
                                <Text style={styles.featureItem}>✅ Eliminar</Text>
                            )}
                        </View>
                    )}
                </View>

                <TouchableOpacity 
                    style={styles.backButton} 
                    onPress={() => setCurrentModule('')}
                >
                    <Text style={styles.backButtonText}>← Volver al Dashboard</Text>
                </TouchableOpacity>
            </View>
        );
    }    // Dashboard principal después del login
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
    // Estilos para módulos
    moduleContainer: {
        flex: 1,
        padding: 20,
        backgroundColor: '#f5f7fa',
    },
    moduleTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 10,
        color: '#333',
    },
    moduleSubtitle: {
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 30,
        color: '#666',
    },
    moduleContent: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        marginBottom: 30,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    moduleText: {
        fontSize: 18,
        textAlign: 'center',
        marginBottom: 10,
        color: '#333',
    },
    moduleDescription: {
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 20,
        color: '#666',
    },
    adminFeatures: {
        backgroundColor: '#e8f5e8',
        padding: 15,
        borderRadius: 8,
        marginBottom: 10,
    },
    coordinatorFeatures: {
        backgroundColor: '#fff3e0',
        padding: 15,
        borderRadius: 8,
        marginBottom: 10,
    },
    featuresTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#333',
    },
    featureItem: {
        fontSize: 14,
        marginBottom: 5,
        color: '#2d5a2d',
    },
    featureItemDisabled: {
        fontSize: 14,
        marginBottom: 5,
        color: '#999',
        textDecorationLine: 'line-through',
    },
    backButton: {
        backgroundColor: '#6c757d',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
    },
    backButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
