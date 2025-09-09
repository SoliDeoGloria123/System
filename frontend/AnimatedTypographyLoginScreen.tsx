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
    PixelRatio,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from './SimpleAuthContext';
import ShaderBackground from './components/ShaderBackground';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';

const { width, height } = Dimensions.get('window');

// Sistema de breakpoints responsivo
const getDeviceType = () => {
    return {
        isXSmall: width < 350,
        isSmall: width >= 350 && width < 400,
        isMedium: width >= 400 && width < 500,
        isLarge: width >= 500 && width < 768,
        isXLarge: width >= 768,
        width,
        height,
    };
};

const AnimatedTypographyLoginContent: React.FC = () => {
    const { colors, isDark, toggleTheme } = useTheme();
    const { login } = useAuth();
    const [username, setUsername] = useState('admin');
    const [password, setPassword] = useState('admin123');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [focusedInput, setFocusedInput] = useState<'username' | 'password' | null>(null);

    const device = getDeviceType();

    // Escalado responsivo
    const scale = (size: number) => {
        let scaleFactor = 1;
        if (device.isXSmall) scaleFactor = 0.85;
        else if (device.isSmall) scaleFactor = 0.9;
        else if (device.isMedium) scaleFactor = 1;
        else scaleFactor = 1.1;
        
        return Math.round(size * scaleFactor * PixelRatio.getFontScale());
    };

    const spacing = (size: number) => {
        if (device.isXSmall) return size * 0.7;
        if (device.isSmall) return size * 0.8;
        if (device.isMedium) return size * 0.9;
        return size;
    };

    // Fuentes tipográficas del sistema
    const fonts = {
        // FIGTREE equivalents
        regular: Platform.select({
            ios: 'System',
            android: 'Roboto',
            default: 'system',
        }),
        medium: Platform.select({
            ios: 'System',
            android: 'Roboto-Medium',
            default: 'system',
        }),
        semiBold: Platform.select({
            ios: 'System',
            android: 'Roboto',
            default: 'system',
        }),
        bold: Platform.select({
            ios: 'System',
            android: 'Roboto-Bold',
            default: 'system',
        }),
        // INSTRUMENT SERIF equivalent
        serifItalic: Platform.select({
            ios: 'Times New Roman',
            android: 'serif',
            default: 'serif',
        }),
    };

    const handleLogin = async () => {
        if (!username || !password) {
            Alert.alert('Error', 'Por favor completa todos los campos');
            return;
        }

        try {
            setLoading(true);
            console.log('🔐 Attempting login with:', { username, password: '***' });
            
            // Hacer la llamada de login directamente
            const response = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({ 
                    username: username.trim(), 
                    password: password.trim() 
                }),
            });

            console.log('📡 Response status:', response.status);

            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ Response error:', errorText);
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log('✅ Login success:', data);

            // Llamar al login del contexto
            await login({ username, password });
            
        } catch (error: any) {
            console.error('🚨 Login error:', error);
            let errorMessage = 'Error de conexión';
            
            if (error.message.includes('401')) {
                errorMessage = 'Usuario o contraseña incorrectos';
            } else if (error.message.includes('500')) {
                errorMessage = 'Error del servidor. Intenta más tarde.';
            } else if (error.message.includes('Network')) {
                errorMessage = 'No se puede conectar al servidor. Verifica tu conexión.';
            }
            
            Alert.alert('Error de Inicio de Sesión', errorMessage);
        } finally {
            setLoading(false);
        }
    };

    // Estilos responsivos dinámicos
    const responsiveStyles = {
        // Contenedores
        containerPadding: spacing(24),
        cardPadding: spacing(32),
        cardMaxWidth: device.isXLarge ? 450 : device.isLarge ? 400 : width * 0.9,
        
        // Fuentes
        logoSize: scale(32),
        titleSize: scale(28),
        subtitleSize: scale(16),
        labelSize: scale(14),
        inputSize: scale(16),
        buttonSize: scale(16),
        
        // Espaciado
        logoMargin: spacing(24),
        titleMargin: spacing(16),
        inputMargin: spacing(16),
        buttonMargin: spacing(24),
        
        // Componentes
        inputHeight: scale(48),
        buttonHeight: scale(52),
        borderRadius: spacing(12),
        iconSize: scale(20),
    };

    return (
        <View style={styles.container}>
            <StatusBar
                barStyle={isDark ? "light-content" : "dark-content"}
                backgroundColor="transparent"
                translucent
            />
            
            {/* Fondo Animado */}
            <View style={StyleSheet.absoluteFillObject}>
                <ShaderBackground />
            </View>
            
            {/* Overlay con gradiente para mejor legibilidad */}
            <LinearGradient
                colors={isDark ? 
                    ['rgba(15, 23, 42, 0.8)', 'rgba(30, 41, 59, 0.9)'] :
                    ['rgba(248, 250, 252, 0.8)', 'rgba(241, 245, 249, 0.9)']
                }
                style={StyleSheet.absoluteFillObject}
            />
            
            {/* Theme Toggle Button */}
            <TouchableOpacity
                style={[
                    styles.themeToggle,
                    {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        top: spacing(60),
                        right: spacing(20),
                    }
                ]}
                onPress={toggleTheme}
            >
                <Ionicons 
                    name={isDark ? "sunny" : "moon"} 
                    size={responsiveStyles.iconSize} 
                    color={colors.primary} 
                />
            </TouchableOpacity>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    contentContainerStyle={[
                        styles.scrollContainer,
                        { paddingHorizontal: responsiveStyles.containerPadding }
                    ]}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Login Card con efecto glassmorphism */}
                    <View style={[
                        styles.loginCard,
                        {
                            backgroundColor: isDark ? 
                                'rgba(30, 41, 59, 0.8)' : 
                                'rgba(255, 255, 255, 0.9)',
                            borderColor: isDark ? 
                                'rgba(255, 255, 255, 0.1)' : 
                                'rgba(0, 0, 0, 0.1)',
                            borderRadius: responsiveStyles.borderRadius,
                            padding: responsiveStyles.cardPadding,
                            maxWidth: responsiveStyles.cardMaxWidth,
                            backdropFilter: 'blur(20px)',
                            shadowColor: isDark ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.1)',
                        }
                    ]}>
                        {/* Logo y Sistema */}
                        <View style={[styles.logoContainer, { marginBottom: responsiveStyles.logoMargin }]}>
                            <View style={[
                                styles.logoIcon,
                                {
                                    backgroundColor: colors.primary,
                                    width: scale(60),
                                    height: scale(60),
                                    borderRadius: scale(30),
                                }
                            ]}>
                                <Ionicons 
                                    name="cube" 
                                    size={scale(28)} 
                                    color="#ffffff" 
                                />
                            </View>
                            
                            <Text style={[
                                styles.logoText,
                                {
                                    color: colors.text,
                                    fontSize: responsiveStyles.logoSize,
                                    fontFamily: fonts.bold,
                                    fontWeight: 'bold',
                                    marginTop: spacing(16),
                                }
                            ]}>
                                Sistema de{' '}
                                <Text style={[
                                    styles.logoAccent,
                                    {
                                        fontFamily: fonts.serifItalic,
                                        fontStyle: 'italic',
                                        color: colors.primary,
                                    }
                                ]}>
                                    Inventario
                                </Text>
                            </Text>
                            
                            <Text style={[
                                styles.logoSubtext,
                                {
                                    color: colors.textSecondary,
                                    fontSize: responsiveStyles.subtitleSize,
                                    fontFamily: fonts.regular,
                                    marginTop: spacing(8),
                                }
                            ]}>
                                Accede a tu cuenta para continuar
                            </Text>
                        </View>

                        {/* Form Fields */}
                        <View style={styles.formContainer}>
                            {/* Username Field */}
                            <View style={[styles.inputContainer, { marginBottom: responsiveStyles.inputMargin }]}>
                                <Text style={[
                                    styles.inputLabel,
                                    {
                                        color: colors.text,
                                        fontSize: responsiveStyles.labelSize,
                                        fontFamily: fonts.medium,
                                        fontWeight: '500',
                                    }
                                ]}>
                                    Usuario
                                </Text>
                                
                                <View style={[
                                    styles.inputWrapper,
                                    {
                                        backgroundColor: isDark ? 
                                            'rgba(51, 65, 85, 0.8)' : 
                                            'rgba(255, 255, 255, 0.9)',
                                        borderColor: focusedInput === 'username' ? 
                                            colors.primary : 
                                            (isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)'),
                                        borderRadius: responsiveStyles.borderRadius,
                                        height: responsiveStyles.inputHeight,
                                        marginTop: spacing(8),
                                    }
                                ]}>
                                    <Ionicons 
                                        name="person-outline" 
                                        size={responsiveStyles.iconSize} 
                                        color={focusedInput === 'username' ? colors.primary : colors.textMuted}
                                        style={{ marginLeft: spacing(16) }}
                                    />
                                    <TextInput
                                        style={[
                                            styles.textInput,
                                            {
                                                color: colors.text,
                                                fontSize: responsiveStyles.inputSize,
                                                fontFamily: fonts.regular,
                                                flex: 1,
                                                paddingHorizontal: spacing(12),
                                            }
                                        ]}
                                        placeholder="admin"
                                        placeholderTextColor={colors.textMuted}
                                        value={username}
                                        onChangeText={setUsername}
                                        onFocus={() => setFocusedInput('username')}
                                        onBlur={() => setFocusedInput(null)}
                                        autoCapitalize="none"
                                        autoComplete="username"
                                    />
                                </View>
                            </View>

                            {/* Password Field */}
                            <View style={[styles.inputContainer, { marginBottom: responsiveStyles.buttonMargin }]}>
                                <Text style={[
                                    styles.inputLabel,
                                    {
                                        color: colors.text,
                                        fontSize: responsiveStyles.labelSize,
                                        fontFamily: fonts.medium,
                                        fontWeight: '500',
                                    }
                                ]}>
                                    Contraseña
                                </Text>
                                
                                <View style={[
                                    styles.inputWrapper,
                                    {
                                        backgroundColor: isDark ? 
                                            'rgba(51, 65, 85, 0.8)' : 
                                            'rgba(255, 255, 255, 0.9)',
                                        borderColor: focusedInput === 'password' ? 
                                            colors.primary : 
                                            (isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)'),
                                        borderRadius: responsiveStyles.borderRadius,
                                        height: responsiveStyles.inputHeight,
                                        marginTop: spacing(8),
                                    }
                                ]}>
                                    <Ionicons 
                                        name="lock-closed-outline" 
                                        size={responsiveStyles.iconSize} 
                                        color={focusedInput === 'password' ? colors.primary : colors.textMuted}
                                        style={{ marginLeft: spacing(16) }}
                                    />
                                    <TextInput
                                        style={[
                                            styles.textInput,
                                            {
                                                color: colors.text,
                                                fontSize: responsiveStyles.inputSize,
                                                fontFamily: fonts.regular,
                                                flex: 1,
                                                paddingHorizontal: spacing(12),
                                            }
                                        ]}
                                        placeholder="••••••••"
                                        placeholderTextColor={colors.textMuted}
                                        value={password}
                                        onChangeText={setPassword}
                                        onFocus={() => setFocusedInput('password')}
                                        onBlur={() => setFocusedInput(null)}
                                        secureTextEntry={!showPassword}
                                        autoComplete="password"
                                    />
                                    <TouchableOpacity
                                        style={{ paddingHorizontal: spacing(16) }}
                                        onPress={() => setShowPassword(!showPassword)}
                                    >
                                        <Ionicons 
                                            name={showPassword ? "eye-off-outline" : "eye-outline"} 
                                            size={responsiveStyles.iconSize} 
                                            color={colors.textMuted}
                                        />
                                    </TouchableOpacity>
                                </View>
                            </View>

                            {/* Login Button */}
                            <TouchableOpacity
                                style={[
                                    styles.loginButton,
                                    {
                                        backgroundColor: loading ? 
                                            colors.primaryDark : 
                                            colors.primary,
                                        borderRadius: responsiveStyles.borderRadius,
                                        height: responsiveStyles.buttonHeight,
                                        opacity: loading ? 0.8 : 1,
                                    }
                                ]}
                                onPress={handleLogin}
                                disabled={loading}
                                activeOpacity={0.8}
                            >
                                {loading ? (
                                    <Text style={[
                                        styles.buttonText,
                                        {
                                            color: '#ffffff',
                                            fontSize: responsiveStyles.buttonSize,
                                            fontFamily: fonts.semiBold,
                                            fontWeight: '600',
                                        }
                                    ]}>
                                        Iniciando...
                                    </Text>
                                ) : (
                                    <>
                                        <Ionicons 
                                            name="log-in-outline" 
                                            size={responsiveStyles.iconSize} 
                                            color="#ffffff"
                                            style={{ marginRight: spacing(8) }}
                                        />
                                        <Text style={[
                                            styles.buttonText,
                                            {
                                                color: '#ffffff',
                                                fontSize: responsiveStyles.buttonSize,
                                                fontFamily: fonts.semiBold,
                                                fontWeight: '600',
                                            }
                                        ]}>
                                            Iniciar Sesión
                                        </Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </View>

                        {/* Demo Credentials */}
                        <View style={[
                            styles.demoContainer,
                            {
                                marginTop: spacing(24),
                                backgroundColor: isDark ? 
                                    'rgba(51, 65, 85, 0.6)' : 
                                    'rgba(241, 245, 249, 0.8)',
                                borderRadius: responsiveStyles.borderRadius,
                                padding: spacing(16),
                            }
                        ]}>
                            <Text style={[
                                styles.demoTitle,
                                {
                                    color: colors.primary,
                                    fontSize: responsiveStyles.labelSize,
                                    fontFamily: fonts.semiBold,
                                    fontWeight: '600',
                                    marginBottom: spacing(8),
                                }
                            ]}>
                                💡 Credenciales{' '}
                                <Text style={[
                                    {
                                        fontFamily: fonts.serifItalic,
                                        fontStyle: 'italic',
                                    }
                                ]}>
                                    Demo
                                </Text>
                            </Text>
                            
                            <View style={styles.credentialRow}>
                                <Ionicons name="checkmark-circle" size={scale(16)} color="#10b981" />
                                <Text style={[
                                    styles.credentialText,
                                    {
                                        color: colors.textSecondary,
                                        fontSize: scale(12),
                                        fontFamily: fonts.regular,
                                        marginLeft: spacing(8),
                                    }
                                ]}>
                                    <Text style={{ fontFamily: fonts.semiBold, fontWeight: '600' }}>Administrador</Text>: admin / admin123
                                </Text>
                            </View>
                            
                            <View style={styles.credentialRow}>
                                <Ionicons name="checkmark-circle" size={scale(16)} color="#10b981" />
                                <Text style={[
                                    styles.credentialText,
                                    {
                                        color: colors.textSecondary,
                                        fontSize: scale(12),
                                        fontFamily: fonts.regular,
                                        marginLeft: spacing(8),
                                    }
                                ]}>
                                    <Text style={{ fontFamily: fonts.semiBold, fontWeight: '600' }}>Coordinador</Text>: coordinador / coord123
                                </Text>
                            </View>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
};

const AnimatedTypographyLoginScreen: React.FC = () => {
    return (
        <ThemeProvider>
            <SafeAreaProvider>
                <SafeAreaView style={{ flex: 1 }}>
                    <AnimatedTypographyLoginContent />
                </SafeAreaView>
            </SafeAreaProvider>
        </ThemeProvider>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    themeToggle: {
        position: 'absolute',
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        borderWidth: 1,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContainer: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 40,
    },
    loginCard: {
        width: '100%',
        borderWidth: 1,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 24,
        elevation: 12,
    },
    logoContainer: {
        alignItems: 'center',
    },
    logoIcon: {
        alignItems: 'center',
        justifyContent: 'center',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 6,
    },
    logoText: {
        textAlign: 'center',
        lineHeight: 36,
    },
    logoAccent: {
        // Styling handled inline
    },
    logoSubtext: {
        textAlign: 'center',
    },
    formContainer: {
        width: '100%',
    },
    inputContainer: {
        width: '100%',
    },
    inputLabel: {
        marginBottom: 4,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 2,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    textInput: {
        // Flex and padding handled inline
    },
    loginButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    buttonText: {
        textAlign: 'center',
    },
    demoContainer: {
        width: '100%',
    },
    demoTitle: {
        textAlign: 'center',
    },
    credentialRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 4,
    },
    credentialText: {
        flex: 1,
    },
});

export default AnimatedTypographyLoginScreen;
