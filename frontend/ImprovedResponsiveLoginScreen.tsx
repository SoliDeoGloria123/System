import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
    Dimensions,
    StatusBar,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import ShaderBackground from './components/ShaderBackground';
import ModernCard from './components/ModernCard';
import ModernButton from './components/ModernButton';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from './SimpleAuthContext';

const { width, height } = Dimensions.get('window');

// Responsive breakpoints
const isTablet = width >= 768;
const isDesktop = width >= 1024;
const isSmallPhone = width < 375;

const ResponsiveLoginScreenContent: React.FC = () => {
    const { colors, isDark, toggleTheme } = useTheme();
    const { login } = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [focusedInput, setFocusedInput] = useState<'username' | 'password' | null>(null);

    const handleLogin = async () => {
        if (!username || !password) {
            Alert.alert('Error', 'Por favor completa todos los campos');
            return;
        }

        try {
            setLoading(true);
            console.log('Attempting login with:', { username, password: '***' });
            const result = await login({ username, password });
            console.log('Login result:', result);
            Alert.alert('Éxito', 'Inicio de sesión exitoso');
        } catch (error: any) {
            console.error('Login error in component:', error);
            Alert.alert('Error', error.message || 'Credenciales incorrectas. Intenta nuevamente.');
        } finally {
            setLoading(false);
        }
    };

    const getResponsiveStyles = () => ({
        containerPadding: isDesktop ? 60 : isTablet ? 40 : 24,
        cardWidth: isDesktop ? Math.min(500, width * 0.4) : 
                   isTablet ? Math.min(400, width * 0.6) : 
                   width - 48,
        cardMaxWidth: isDesktop ? 500 : isTablet ? 400 : width - 48,
        titleSize: isDesktop ? 36 : isTablet ? 32 : isSmallPhone ? 24 : 28,
        subtitleSize: isDesktop ? 18 : isTablet ? 16 : 14,
        inputHeight: isDesktop ? 56 : isTablet ? 52 : 48,
        buttonHeight: isDesktop ? 56 : isTablet ? 52 : 48,
        spacing: isDesktop ? 24 : isTablet ? 20 : 16,
    });

    const responsiveStyles = getResponsiveStyles();

    // Dynamic colors based on theme
    const dynamicStyles = StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: isDark ? '#111827' : '#f8fafc',
        },
        title: {
            fontSize: responsiveStyles.titleSize,
            fontWeight: '800',
            color: isDark ? 'white' : '#1f2937',
            textAlign: 'center',
            fontFamily: 'Figtree',
            letterSpacing: -0.5,
            marginBottom: responsiveStyles.spacing / 2,
        },
        titleHighlight: {
            color: '#1b62fc',
            fontFamily: 'InstrumentSerif',
            fontStyle: 'italic',
        },
        subtitle: {
            fontSize: responsiveStyles.subtitleSize,
            color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(31, 41, 55, 0.7)',
            textAlign: 'center',
            fontFamily: 'Figtree',
            lineHeight: 24,
        },
        inputLabel: {
            fontSize: 16,
            fontWeight: '600',
            color: isDark ? 'white' : '#374151',
            marginBottom: 8,
            fontFamily: 'Figtree',
        },
        inputLabelHighlight: {
            color: '#1b62fc',
            fontFamily: 'InstrumentSerif',
            fontStyle: 'italic',
        },
        inputWrapper: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.9)',
            borderRadius: 16,
            paddingHorizontal: 16,
            gap: 12,
            height: responsiveStyles.inputHeight,
            borderWidth: 1,
            shadowColor: isDark ? '#1b62fc' : '#000',
            shadowOffset: {
                width: 0,
                height: 2,
            },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 3,
        },
        input: {
            flex: 1,
            color: isDark ? 'white' : '#1f2937',
            fontFamily: 'Figtree',
            fontWeight: '500',
            fontSize: isSmallPhone ? 14 : 16,
        },
        loginCard: {
            width: '100%',
            borderRadius: 24,
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.95)',
            borderWidth: 1,
            borderColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.06)',
            shadowColor: '#000',
            shadowOffset: {
                width: 0,
                height: 20,
            },
            shadowOpacity: isDark ? 0.25 : 0.15,
            shadowRadius: 25,
            elevation: 25,
            padding: responsiveStyles.spacing,
        },
        demoTitle: {
            fontSize: isSmallPhone ? 14 : 16,
            fontWeight: '600',
            color: isDark ? 'white' : '#374151',
            marginBottom: 12,
            fontFamily: 'Figtree',
            textAlign: 'center',
        },
        demoTitleHighlight: {
            color: '#1b62fc',
            fontFamily: 'InstrumentSerif',
            fontStyle: 'italic',
        },
        demoRoleText: {
            fontSize: isSmallPhone ? 12 : 14,
            color: isDark ? 'white' : '#374151',
            fontWeight: '600',
            fontFamily: 'Figtree',
        },
        demoCredText: {
            fontSize: isSmallPhone ? 11 : 12,
            color: isDark ? 'rgba(255, 255, 255, 0.7)' : 'rgba(55, 65, 81, 0.7)',
            fontFamily: 'Figtree',
            fontWeight: '500',
        },
    });

    return (
        <View style={dynamicStyles.container}>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor="transparent" translucent />
            
            {/* Shader Background */}
            <ShaderBackground />
            
            {/* Theme Toggle */}
            <SafeAreaView>
                <View style={[styles.themeToggleContainer, { 
                    paddingHorizontal: responsiveStyles.containerPadding 
                }]}>
                    <TouchableOpacity 
                        style={[styles.themeToggle, {
                            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.15)',
                        }]}
                        onPress={toggleTheme}
                    >
                        <Ionicons 
                            name={isDark ? "sunny" : "moon"} 
                            size={20} 
                            color={isDark ? "white" : "#1f2937"}
                        />
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
            
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardContainer}
            >
                <ScrollView
                    contentContainerStyle={[styles.scrollContainer, {
                        paddingHorizontal: responsiveStyles.containerPadding,
                        paddingVertical: responsiveStyles.spacing,
                    }]}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Login Card */}
                    <View style={[styles.loginContainer, {
                        width: responsiveStyles.cardWidth,
                        maxWidth: responsiveStyles.cardMaxWidth,
                    }]}>
                        <View style={dynamicStyles.loginCard}>
                            {/* Header */}
                            <View style={[styles.header, { 
                                marginBottom: responsiveStyles.spacing 
                            }]}>
                                <View style={styles.logoContainer}>
                                    <View style={styles.logo}>
                                        <Ionicons name="cube" size={32} color="#1b62fc" />
                                    </View>
                                </View>
                                
                                <Text style={dynamicStyles.title}>
                                    Sistema de{' '}
                                    <Text style={dynamicStyles.titleHighlight}>Inventario</Text>
                                </Text>
                                
                                <Text style={dynamicStyles.subtitle}>
                                    Accede a tu cuenta para continuar
                                </Text>
                            </View>
                            
                            {/* Login Form */}
                            <View style={[styles.form, { gap: responsiveStyles.spacing }]}>
                                {/* Username Input */}
                                <View style={styles.inputContainer}>
                                    <Text style={dynamicStyles.inputLabel}>
                                        <Text style={dynamicStyles.inputLabelHighlight}>Usuario</Text>
                                    </Text>
                                    <View style={[
                                        dynamicStyles.inputWrapper,
                                        {
                                            borderColor: focusedInput === 'username' ? '#1b62fc' : (
                                                isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)'
                                            ),
                                            borderWidth: focusedInput === 'username' ? 2 : 1,
                                        }
                                    ]}>
                                        <Ionicons 
                                            name="person" 
                                            size={20} 
                                            color={focusedInput === 'username' ? '#1b62fc' : (
                                                isDark ? 'rgba(255, 255, 255, 0.6)' : 'rgba(107, 114, 128, 0.8)'
                                            )} 
                                        />
                                        <TextInput
                                            style={dynamicStyles.input}
                                            placeholder="Ingresa tu usuario"
                                            placeholderTextColor={isDark ? 'rgba(255, 255, 255, 0.5)' : 'rgba(107, 114, 128, 0.7)'}
                                            value={username}
                                            onChangeText={setUsername}
                                            onFocus={() => setFocusedInput('username')}
                                            onBlur={() => setFocusedInput(null)}
                                            autoCapitalize="none"
                                            autoCorrect={false}
                                        />
                                    </View>
                                </View>
                                
                                {/* Password Input */}
                                <View style={styles.inputContainer}>
                                    <Text style={dynamicStyles.inputLabel}>
                                        <Text style={dynamicStyles.inputLabelHighlight}>Contraseña</Text>
                                    </Text>
                                    <View style={[
                                        dynamicStyles.inputWrapper,
                                        {
                                            borderColor: focusedInput === 'password' ? '#1b62fc' : (
                                                isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)'
                                            ),
                                            borderWidth: focusedInput === 'password' ? 2 : 1,
                                        }
                                    ]}>
                                        <Ionicons 
                                            name="lock-closed" 
                                            size={20} 
                                            color={focusedInput === 'password' ? '#1b62fc' : (
                                                isDark ? 'rgba(255, 255, 255, 0.6)' : 'rgba(107, 114, 128, 0.8)'
                                            )} 
                                        />
                                        <TextInput
                                            style={dynamicStyles.input}
                                            placeholder="Ingresa tu contraseña"
                                            placeholderTextColor={isDark ? 'rgba(255, 255, 255, 0.5)' : 'rgba(107, 114, 128, 0.7)'}
                                            value={password}
                                            onChangeText={setPassword}
                                            onFocus={() => setFocusedInput('password')}
                                            onBlur={() => setFocusedInput(null)}
                                            secureTextEntry={!showPassword}
                                            autoCapitalize="none"
                                            autoCorrect={false}
                                        />
                                        <TouchableOpacity
                                            onPress={() => setShowPassword(!showPassword)}
                                            style={styles.passwordToggle}
                                        >
                                            <Ionicons 
                                                name={showPassword ? "eye-off" : "eye"} 
                                                size={20} 
                                                color={isDark ? 'rgba(255, 255, 255, 0.6)' : 'rgba(107, 114, 128, 0.8)'} 
                                            />
                                        </TouchableOpacity>
                                    </View>
                                </View>
                                
                                {/* Login Button */}
                                <ModernButton
                                    variant="default"
                                    size="lg"
                                    onPress={handleLogin}
                                    disabled={loading || !username || !password}
                                    style={[styles.loginButton, {
                                        height: responsiveStyles.buttonHeight,
                                        marginTop: responsiveStyles.spacing / 2,
                                        opacity: (loading || !username || !password) ? 0.6 : 1,
                                    }] as any}
                                >
                                    <View style={styles.loginButtonContent}>
                                        {loading ? (
                                            <Ionicons name="refresh" size={20} color="#1b62fc" />
                                        ) : (
                                            <Ionicons name="log-in" size={20} color="#1b62fc" />
                                        )}
                                        <Text style={[styles.loginButtonText, {
                                            fontSize: isSmallPhone ? 14 : 16,
                                        }]}>
                                            {loading ? 'Iniciando Sesión...' : 'Iniciar Sesión'}
                                        </Text>
                                    </View>
                                </ModernButton>
                            </View>
                            
                            {/* Demo Credentials */}
                            <View style={[styles.demoSection, { 
                                marginTop: responsiveStyles.spacing * 1.5,
                                backgroundColor: isDark ? 'rgba(27, 98, 252, 0.08)' : 'rgba(59, 130, 246, 0.05)',
                                borderColor: isDark ? 'rgba(27, 98, 252, 0.2)' : 'rgba(59, 130, 246, 0.15)',
                            }]}>
                                <Text style={dynamicStyles.demoTitle}>
                                    💡 <Text style={dynamicStyles.demoTitleHighlight}>Credenciales Demo</Text>
                                </Text>
                                
                                <View style={styles.demoCredentials}>
                                    <View style={[styles.demoItem, {
                                        backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.8)',
                                    }]}>
                                        <View style={styles.demoRole}>
                                            <Ionicons name="shield-checkmark" size={16} color="#10b981" />
                                            <Text style={dynamicStyles.demoRoleText}>Administrador</Text>
                                        </View>
                                        <Text style={dynamicStyles.demoCredText}>
                                            admin / admin123
                                        </Text>
                                    </View>
                                    
                                    <View style={[styles.demoItem, {
                                        backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.8)',
                                    }]}>
                                        <View style={styles.demoRole}>
                                            <Ionicons name="person" size={16} color="#1b62fc" />
                                            <Text style={dynamicStyles.demoRoleText}>Coordinador</Text>
                                        </View>
                                        <Text style={dynamicStyles.demoCredText}>
                                            coordinador / coord123
                                        </Text>
                                    </View>
                                </View>
                            </View>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
};

// Main Component with Theme Provider
const ImprovedResponsiveLoginScreen: React.FC = () => {
    return (
        <SafeAreaProvider>
            <ThemeProvider>
                <ResponsiveLoginScreenContent />
            </ThemeProvider>
        </SafeAreaProvider>
    );
};

const styles = StyleSheet.create({
    themeToggleContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        paddingTop: 20,
    },
    themeToggle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    keyboardContainer: {
        flex: 1,
    },
    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: height - 100,
    },
    loginContainer: {
        alignItems: 'center',
    },
    
    // Header Styles
    header: {
        alignItems: 'center',
    },
    logoContainer: {
        marginBottom: 20,
    },
    logo: {
        width: 80,
        height: 80,
        borderRadius: 24,
        backgroundColor: 'rgba(27, 98, 252, 0.15)',
        borderWidth: 2,
        borderColor: 'rgba(27, 98, 252, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#1b62fc',
        shadowOffset: {
            width: 0,
            height: 8,
        },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 12,
    },
    
    // Form Styles
    form: {
        width: '100%',
    },
    inputContainer: {
        width: '100%',
    },
    passwordToggle: {
        padding: 4,
    },
    
    // Button Styles
    loginButton: {
        backgroundColor: 'rgba(27, 98, 252, 0.2)',
        borderWidth: 1,
        borderColor: 'rgba(27, 98, 252, 0.4)',
        borderRadius: 16,
        shadowColor: '#1b62fc',
        shadowOffset: {
            width: 0,
            height: 8,
        },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 12,
    },
    loginButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    loginButtonText: {
        color: '#1b62fc',
        fontWeight: '700',
        fontFamily: 'Figtree',
    },
    
    // Demo Section Styles
    demoSection: {
        width: '100%',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
    },
    demoCredentials: {
        gap: 8,
    },
    demoItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 12,
        borderRadius: 12,
    },
    demoRole: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
});

export default ImprovedResponsiveLoginScreen;
