import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator,
    Alert,
    StyleSheet,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { LoginCredentials } from '../types';

const LoginScreen: React.FC = () => {
    const { login, isLoading } = useAuth();    const [credentials, setCredentials] = useState<LoginCredentials>({
        username: '',
        password: '',
    });

    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const handleInputChange = (field: keyof LoginCredentials, value: string) => {
        setCredentials((prev) => ({
            ...prev,
            [field]: value.trim(),
        }));
    };    const validateForm = (): boolean => {
        if (!credentials.username || !credentials.password) {
            Alert.alert('Error', 'Por favor, completa todos los campos.');
            return false;
        }
        return true;
    };

    const handleLogin = async () => {
        if (!validateForm()) return;

        try {
            const response = await login(credentials);
            if (response.success) {
                Alert.alert('Éxito', 'Inicio de sesión exitoso');
            } else {
                Alert.alert('Error', response.message || 'Error al iniciar sesión');
            }
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Error de conexión');
        }
    };

    return (
        <KeyboardAvoidingView 
            style={styles.container} 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView 
                contentContainerStyle={styles.scrollContainer}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.logoContainer}>
                    <Text style={styles.logoText}>📱</Text>
                    <Text style={styles.appTitle}>Gestión de Productos</Text>
                    <Text style={styles.subtitle}>Sistema de administración</Text>
                </View>

                <View style={styles.formContainer}>
                    <Text style={styles.formTitle}>Iniciar Sesión</Text>
                      <View style={styles.inputContainer}>
                        <Text style={styles.inputLabel}>Usuario</Text>
                        <TextInput
                            style={styles.textInput}
                            value={credentials.username}
                            onChangeText={(value) => handleInputChange('username', value)}
                            placeholder="admin o coordinador"
                            placeholderTextColor="#999"
                            autoCorrect={false}
                            editable={!isLoading}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.inputLabel}>Contraseña</Text>
                        <View style={styles.passwordContainer}>
                            <TextInput
                                style={[styles.textInput, styles.passwordInput]}
                                value={credentials.password}
                                onChangeText={(value) => handleInputChange('password', value)}
                                placeholder="Tu contraseña"
                                placeholderTextColor="#999"
                                secureTextEntry={!isPasswordVisible}
                                autoCapitalize="none"
                                autoCorrect={false}
                                editable={!isLoading}
                            />
                            <TouchableOpacity 
                                style={styles.eyeButton} 
                                onPress={() => setIsPasswordVisible(!isPasswordVisible)} 
                                disabled={isLoading}
                            >
                                <Text style={styles.eyeButtonText}>
                                    {isPasswordVisible ? '🙈' : '👁️'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <TouchableOpacity 
                        style={[styles.loginButton, isLoading && styles.loginButtonDisabled]} 
                        onPress={handleLogin} 
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <ActivityIndicator color="#fff" size="small" />
                        ) : (
                            <Text style={styles.loginButtonText}>Iniciar Sesión</Text>
                        )}
                    </TouchableOpacity>

                    <View style={styles.infoContainer}>
                        <Text style={styles.infoText}>Credenciales de prueba:</Text>
                        <Text style={styles.demoText}>Admin: admin / admin123</Text>
                        <Text style={styles.demoText}>Coordinador: coordinador / coord123</Text>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    scrollContainer: {
        flexGrow: 1,
        padding: 20,
        justifyContent: 'center',
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 40,
    },
    logoText: {
        fontSize: 60,
        marginBottom: 10,
    },
    appTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 5,
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
    },
    formContainer: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    formTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 20,
        textAlign: 'center',
    },
    inputContainer: {
        marginBottom: 15,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#333',
        marginBottom: 5,
    },
    textInput: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        backgroundColor: '#fff',
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    passwordInput: {
        flex: 1,
    },
    eyeButton: {
        position: 'absolute',
        right: 12,
        padding: 5,
    },
    eyeButtonText: {
        fontSize: 18,
    },
    loginButton: {
        backgroundColor: '#007AFF',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10,
    },
    loginButtonDisabled: {
        backgroundColor: '#ccc',
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    infoContainer: {
        marginTop: 20,
        padding: 15,
        backgroundColor: '#f0f0f0',
        borderRadius: 8,
    },
    infoText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#333',
        marginBottom: 5,
        textAlign: 'center',
    },
    demoText: {
        fontSize: 12,
        color: '#666',
        textAlign: 'center',
        marginTop: 2,
    },
});

export default LoginScreen;