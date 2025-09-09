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
    Animated,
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
            const result = await login({ username, password });
            Alert.alert('Éxito', 'Inicio de sesión exitoso');
        } catch (error) {
            Alert.alert('Error', 'Credenciales incorrectas. Intenta nuevamente.');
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

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
            
            {/* Shader Background */}
            <ShaderBackground />
            
            {/* Theme Toggle */}
            <SafeAreaView>
                <View style={[styles.themeToggleContainer, { 
                    paddingHorizontal: responsiveStyles.containerPadding 
                }]}>
                    <TouchableOpacity 
                        style={styles.themeToggle}
                        onPress={toggleTheme}
                    >
                        <Ionicons 
                            name={isDark ? "sunny" : "moon"} 
                            size={20} 
                            color="white" 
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
                        <ModernCard variant="glass" style={[styles.loginCard, {
                            padding: responsiveStyles.spacing,
                        }] as any}>
                            {/* Header */}
                            <View style={[styles.header, { 
                                marginBottom: responsiveStyles.spacing 
                            }]}>
                                <View style={styles.logoContainer}>
                                    <View style={styles.logo}>
                                        <Ionicons name="cube" size={32} color="#1b62fc" />
                                    </View>
                                </View>
                                
                                <Text style={[styles.title, { 
                                    fontSize: responsiveStyles.titleSize,
                                    marginBottom: responsiveStyles.spacing / 2,
                                }]}>
                                    Sistema de{' '}
                                    <Text style={styles.titleHighlight}>Inventario</Text>
                                </Text>
                                
                                <Text style={[styles.subtitle, { 
                                    fontSize: responsiveStyles.subtitleSize 
                                }]}>
                                    Accede a tu cuenta para continuar
                                </Text>
                            </View>
                            
                            {/* Login Form */}
                            <View style={[styles.form, { gap: responsiveStyles.spacing }]}>
                                {/* Username Input */}
                                <View style={styles.inputContainer}>
                                    <Text style={styles.inputLabel}>
                                        <Text style={styles.inputLabelHighlight}>Usuario</Text>
                                    </Text>
                                    <View style={[
                                        styles.inputWrapper,
                                        {
                                            height: responsiveStyles.inputHeight,
                                            borderColor: focusedInput === 'username' ? '#1b62fc' : 'rgba(255, 255, 255, 0.2)',
                                            borderWidth: focusedInput === 'username' ? 2 : 1,
                                        }
                                    ]}>
                                        <Ionicons 
                                            name="person" 
                                            size={20} 
                                            color={focusedInput === 'username' ? '#1b62fc' : 'rgba(255, 255, 255, 0.6)'} 
                                        />
                                        <TextInput
                                            style={[styles.input, {
                                                fontSize: isSmallPhone ? 14 : 16,
                                            }]}
                                            placeholder="Ingresa tu usuario"
                                            placeholderTextColor="rgba(255, 255, 255, 0.5)"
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
                                    <Text style={styles.inputLabel}>
                                        <Text style={styles.inputLabelHighlight}>Contraseña</Text>
                                    </Text>
                                    <View style={[
                                        styles.inputWrapper,
                                        {
                                            height: responsiveStyles.inputHeight,
                                            borderColor: focusedInput === 'password' ? '#1b62fc' : 'rgba(255, 255, 255, 0.2)',
                                            borderWidth: focusedInput === 'password' ? 2 : 1,
                                        }
                                    ]}>
                                        <Ionicons 
                                            name="lock-closed" 
                                            size={20} 
                                            color={focusedInput === 'password' ? '#1b62fc' : 'rgba(255, 255, 255, 0.6)'} 
                                        />
                                        <TextInput
                                            style={[styles.input, {
                                                fontSize: isSmallPhone ? 14 : 16,
                                            }]}
                                            placeholder="Ingresa tu contraseña"
                                            placeholderTextColor="rgba(255, 255, 255, 0.5)"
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
                                                color="rgba(255, 255, 255, 0.6)" 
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
                                marginTop: responsiveStyles.spacing * 1.5 
                            }]}>
                                <Text style={[styles.demoTitle, {
                                    fontSize: isSmallPhone ? 14 : 16,
                                }]}>
                                    💡 <Text style={styles.demoTitleHighlight}>Credenciales Demo</Text>
                                </Text>
                                
                                <View style={styles.demoCredentials}>
                                    <View style={styles.demoItem}>
                                        <View style={styles.demoRole}>
                                            <Ionicons name="shield-checkmark" size={16} color="#10b981" />
                                            <Text style={[styles.demoRoleText, {
                                                fontSize: isSmallPhone ? 12 : 14,
                                            }]}>Administrador</Text>
                                        </View>
                                        <Text style={[styles.demoCredText, {
                                            fontSize: isSmallPhone ? 11 : 12,
                                        }]}>
                                            admin / admin123
                                        </Text>
                                    </View>
                                    
                                    <View style={styles.demoItem}>
                                        <View style={styles.demoRole}>
                                            <Ionicons name="person" size={16} color="#1b62fc" />
                                            <Text style={[styles.demoRoleText, {
                                                fontSize: isSmallPhone ? 12 : 14,
                                            }]}>Coordinador</Text>
                                        </View>
                                        <Text style={[styles.demoCredText, {
                                            fontSize: isSmallPhone ? 11 : 12,
                                        }]}>
                                            coordinador / coord123
                                        </Text>
                                    </View>
                                </View>
                            </View>
                        </ModernCard>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
};

// Main Component with Theme Provider
const ResponsiveLoginScreen: React.FC = () => {
    return (
        <SafeAreaProvider>
            <ThemeProvider>
                <ResponsiveLoginScreenContent />
            </ThemeProvider>
        </SafeAreaProvider>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#111827',
    },
    themeToggleContainer: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        paddingTop: 20,
    },
    themeToggle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        justifyContent: 'center',
        alignItems: 'center',
        // Note: backdropFilter is for web only, React Native uses other blur effects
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
    loginCard: {
        width: '100%',
        borderRadius: 24,
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.12)',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 20,
        },
        shadowOpacity: 0.25,
        shadowRadius: 25,
        elevation: 25,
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
    title: {
        fontWeight: '800',
        color: 'white',
        textAlign: 'center',
        fontFamily: 'Figtree',
        letterSpacing: -0.5,
    },
    titleHighlight: {
        color: '#1b62fc',
        fontFamily: 'InstrumentSerif',
        fontStyle: 'italic',
    },
    subtitle: {
        color: 'rgba(255, 255, 255, 0.7)',
        textAlign: 'center',
        fontFamily: 'Figtree',
        lineHeight: 24,
    },
    
    // Form Styles
    form: {
        width: '100%',
    },
    inputContainer: {
        width: '100%',
    },
    inputLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: 'white',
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
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderRadius: 16,
        paddingHorizontal: 16,
        gap: 12,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    input: {
        flex: 1,
        color: 'white',
        fontFamily: 'Figtree',
        fontWeight: '500',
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
        backgroundColor: 'rgba(27, 98, 252, 0.08)',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(27, 98, 252, 0.2)',
    },
    demoTitle: {
        fontWeight: '600',
        color: 'white',
        marginBottom: 12,
        fontFamily: 'Figtree',
        textAlign: 'center',
    },
    demoTitleHighlight: {
        color: '#1b62fc',
        fontFamily: 'InstrumentSerif',
        fontStyle: 'italic',
    },
    demoCredentials: {
        gap: 8,
    },
    demoItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        padding: 12,
        borderRadius: 12,
    },
    demoRole: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    demoRoleText: {
        color: 'white',
        fontWeight: '600',
        fontFamily: 'Figtree',
    },
    demoCredText: {
        color: 'rgba(255, 255, 255, 0.7)',
        fontFamily: 'Figtree',
        fontWeight: '500',
    },
});

export default ResponsiveLoginScreen;
