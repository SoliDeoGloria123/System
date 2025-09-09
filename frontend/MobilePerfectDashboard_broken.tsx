import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Dimensions,
    Platform,
    StatusBar,
    Alert,
    PixelRatio,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

// Import all modern modules
import ModernCategoriesModule from './ModernCategoriesModule';
import ModernProductsModule from './ModernProductsModule';
import ModernUsersModule from './ModernUsersModule';
import ModernSubcategoriesModule from './ModernSubcategoriesModule';
import ModernReportsModule from './ModernReportsModule';
import ModernSettingsModule from './ModernSettingsModule';

import { useAuth } from './SimpleAuthContext';

// Obtener dimensiones actuales de la pantalla
const { width, height } = Dimensions.get('window');

// Sistema de breakpoints mejorado
const getDeviceType = () => {
    const pixelRatio = PixelRatio.get();
    const fontScale = PixelRatio.getFontScale();
    
    return {
        // Teléfonos pequeños (iPhone SE, Android pequeños)
        isXSmall: width < 350,
        // Teléfonos medianos (iPhone 12/13/14, Android medianos)
        isSmall: width >= 350 && width < 400,
        // Teléfonos grandes (iPhone Plus/Pro Max, Android grandes)
        isMedium: width >= 400 && width < 500,
        // Tablets pequeñas
        isLarge: width >= 500 && width < 768,
        // Tablets grandes y laptops
        isXLarge: width >= 768,
        
        // Info adicional
        width,
        height,
        pixelRatio,
        fontScale,
        isLandscape: width > height,
    };
};

// Hook personalizado para responsividad
const useResponsive = () => {
    const [device, setDevice] = useState(getDeviceType());

    useEffect(() => {
        const subscription = Dimensions.addEventListener('change', ({ window }) => {
            setDevice(getDeviceType());
        });

        return () => subscription?.remove();
    }, []);

    // Función para obtener valores escalados según el dispositivo
    const scale = (size: number) => {
        const { isXSmall, isSmall, isMedium, fontScale } = device;
        
        let scaleFactor = 1;
        if (isXSmall) scaleFactor = 0.85;
        else if (isSmall) scaleFactor = 0.9;
        else if (isMedium) scaleFactor = 1;
        else scaleFactor = 1.1;
        
        return Math.round(size * scaleFactor * fontScale);
    };

    // Función para obtener padding/margin escalados
    const spacing = (size: number) => {
        const { isXSmall, isSmall, isMedium } = device;
        
        if (isXSmall) return size * 0.7;
        if (isSmall) return size * 0.8;
        if (isMedium) return size * 0.9;
        return size;
    };

    return { device, scale, spacing };
};

interface MenuItemProps {
    icon: string;
    title: string;
    subtitle: string;
    onPress: () => void;
    badge?: number;
    color?: string;
    isActive?: boolean;
}

interface Module {
    id: string;
    title: string;
    subtitle: string;
    icon: string;
    color: string;
    badge?: number;
    component: React.ComponentType<any>;
}

const MobilePerfectDashboard: React.FC = () => {
    const { user, logout } = useAuth();
    const { device, scale, spacing } = useResponsive();
    
    const [activeModule, setActiveModule] = useState<string>('dashboard');
    const [sidebarOpen, setSidebarOpen] = useState<boolean>(device.isXLarge); // Siempre abierto en desktop
    const [isDark, setIsDark] = useState<boolean>(false);

    // Auto-abrir sidebar en desktop, auto-cerrar en móvil
    useEffect(() => {
        setSidebarOpen(device.isXLarge);
    }, [device.isXLarge]);

    const modules: Module[] = [
        {
            id: 'dashboard',
            title: 'Panel Principal',
            subtitle: 'Vista general del sistema',
            icon: 'speedometer-outline',
            color: '#1b62fc',
            component: DashboardOverview,
        },
        {
            id: 'categories',
            title: 'Categorías',
            subtitle: 'Gestión de categorías',
            icon: 'folder-outline',
            color: '#10b981',
            badge: 5,
            component: ModernCategoriesModule,
        },
        {
            id: 'subcategories',
            title: 'Subcategorías',
            subtitle: 'Gestión de subcategorías',
            icon: 'folder-open-outline',
            color: '#8b5cf6',
            component: ModernSubcategoriesModule,
        },
        {
            id: 'products',
            title: 'Productos',
            subtitle: 'Inventario de productos',
            icon: 'cube-outline',
            color: '#f59e0b',
            badge: 24,
            component: ModernProductsModule,
        },
        {
            id: 'users',
            title: 'Usuarios',
            subtitle: 'Gestión de usuarios',
            icon: 'people-outline',
            color: '#ef4444',
            component: ModernUsersModule,
        },
        {
            id: 'reports',
            title: 'Reportes',
            subtitle: 'Análisis y estadísticas',
            icon: 'bar-chart-outline',
            color: '#06b6d4',
            component: ModernReportsModule,
        },
        {
            id: 'settings',
            title: 'Configuración',
            subtitle: 'Ajustes del sistema',
            icon: 'settings-outline',
            color: '#6b7280',
            component: ModernSettingsModule,
        },
    ];

    // Componente del ActiveModule actual con props del tema
    const ActiveModuleComponent = modules.find(m => m.id === activeModule)?.component || (() => <DashboardOverview isDark={isDark} />);

    // Wrapper para pasar props del tema a los componentes
    const renderActiveModule = () => {
        if (activeModule === 'dashboard') {
            return <DashboardOverview isDark={isDark} />;
        }
        return <ActiveModuleComponent />;
    };

    // Estilos responsivos dinámicos
    const responsiveStyles = {
        // Tamaños de fuente
        titleSize: scale(24),
        subtitleSize: scale(14),
        menuItemSize: scale(16),
        menuSubtitleSize: scale(12),
        
        // Espaciado
        containerPadding: spacing(16),
        cardPadding: spacing(12),
        itemSpacing: spacing(8),
        
        // Tamaños de componentes
        headerHeight: scale(60),
        sidebarWidth: device.isXSmall ? width * 0.85 : device.isSmall ? width * 0.8 : width * 0.75,
        iconSize: scale(20),
        badgeSize: scale(16),
    };

    // Colores del tema - CORREGIDO para modo claro
    const theme = {
        background: isDark ? '#0f172a' : '#f8fafc',
        surface: isDark ? '#1e293b' : '#ffffff',
        surfaceSecondary: isDark ? '#334155' : '#f1f5f9',
        primary: '#1b62fc',
        text: isDark ? '#f1f5f9' : '#1e293b',
        textSecondary: isDark ? '#94a3b8' : '#64748b',
        textMuted: isDark ? '#64748b' : '#94a3b8',
        border: isDark ? '#334155' : '#e2e8f0',
        shadow: isDark ? 'rgba(0, 0, 0, 0.3)' : 'rgba(0, 0, 0, 0.1)',
        // Colores específicos para dashboard
        cardBackground: isDark ? 'rgba(30, 41, 59, 0.8)' : 'rgba(255, 255, 255, 0.9)',
        cardBorder: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        statValue: isDark ? '#ffffff' : '#1e293b',
        statTitle: isDark ? '#ffffff90' : '#64748b',
        quickActionBg: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
    };

    // Fuentes del sistema basadas en la guía tipográfica
    const fonts = {
        // FIGTREE equivalents usando fuentes del sistema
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
        // INSTRUMENT SERIF equivalent - usando cursiva del sistema
        serifItalic: Platform.select({
            ios: 'Times New Roman',
            android: 'serif',
            default: 'serif',
        }),
    };

    return (
        <SafeAreaProvider>
                    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
            {device.isXLarge ? (
                // Layout Desktop: Sidebar fijo + contenido
                <View style={styles.desktopLayout}>
                    {/* Sidebar Desktop - Siempre visible */}
                    <View style={[
                        styles.desktopSidebar,
                        {
                            backgroundColor: theme.surface,
                            borderRightColor: theme.border,
                        }
                    ]}>
                        {/* Header del sidebar */}
                        <View style={[styles.sidebarHeader, { borderBottomColor: theme.border }]}>
                            <View style={styles.userInfo}>
                                <View style={[
                                    styles.userAvatar,
                                    { backgroundColor: theme.primary }
                                ]}>
                                    <Text style={[
                                        styles.userAvatarText,
                                        {
                                            fontSize: scale(16),
                                            fontFamily: fonts.semiBold,
                                            fontWeight: '600',
                                            color: '#fff',
                                        }
                                    ]}>
                                        {(user?.nombre || 'Admin')[0].toUpperCase()}
                                    </Text>
                                </View>
                                <View>
                                    <Text style={[
                                        styles.userName, 
                                        { 
                                            color: theme.text,
                                            fontSize: scale(16),
                                            fontFamily: fonts.semiBold,
                                            fontWeight: '600',
                                        }
                                    ]}>
                                        {user?.nombre || 'Admin'}
                                    </Text>
                                    <Text style={[
                                        styles.userRole, 
                                        { 
                                            color: theme.textSecondary,
                                            fontSize: scale(12),
                                            fontFamily: fonts.regular,
                                        }
                                    ]}>
                                        {user?.rol === 'admin' ? 'Administrador' : 'Coordinador'}
                                    </Text>
                                </View>
                            </View>
                            
                            <TouchableOpacity
                                style={styles.themeToggle}
                                onPress={() => setIsDark(!isDark)}
                            >
                                <Ionicons 
                                    name={isDark ? "sunny" : "moon"} 
                                    size={responsiveStyles.iconSize} 
                                    color={theme.text} 
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Menu items */}
                        <ScrollView 
                            style={styles.menuContainer}
                            showsVerticalScrollIndicator={false}
                        >
                            {modules.map((module) => (
                                <MenuItem
                                    key={module.id}
                                    icon={module.icon}
                                    title={module.title}
                                    subtitle={module.subtitle}
                                    badge={module.badge}
                                    color={module.color}
                                    isActive={activeModule === module.id}
                                    onPress={() => setActiveModule(module.id)}
                                    theme={theme}
                                    responsiveStyles={responsiveStyles}
                                    fonts={fonts}
                                />
                            ))}
                            
                            {/* Logout Button */}
                            <TouchableOpacity
                                style={[
                                    styles.logoutButton,
                                    {
                                        backgroundColor: '#ef444420',
                                        borderColor: '#ef444440',
                                        marginTop: spacing(20),
                                        borderRadius: spacing(12),
                                        padding: spacing(16),
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        borderWidth: 1,
                                    }
                                ]}
                                onPress={logout}
                            >
                                <Ionicons name="log-out-outline" size={scale(20)} color="#ef4444" />
                                <Text style={[
                                    styles.logoutText,
                                    {
                                        color: '#ef4444',
                                        fontSize: scale(14),
                                        fontFamily: fonts.semiBold,
                                        fontWeight: '600',
                                        marginLeft: spacing(12),
                                    }
                                ]}>
                                    Cerrar Sesión
                                </Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>

                    {/* Contenido principal Desktop */}
                    <View style={[styles.desktopContent, { backgroundColor: theme.background }]}>
                        <ActiveModuleComponent 
                            isDark={isDark} 
                            theme={theme} 
                            responsiveStyles={responsiveStyles}
                            fonts={fonts}
                            userRole={user?.rol || 'admin'}
                            onBack={() => setActiveModule('dashboard')}
                        />
                    </View>
                </View>
            ) : (
                // Layout Móvil: Header + Contenido + Sidebar Overlay
                <>
                    {/* Header móvil */}
                    <View style={[
                        styles.mobileHeader,
                        { 
                            backgroundColor: theme.surface,
                            height: responsiveStyles.headerHeight,
                            paddingHorizontal: responsiveStyles.containerPadding,
                            borderBottomColor: theme.border,
                            shadowColor: theme.shadow,
                        }
                    ]}>
                        <TouchableOpacity
                            style={styles.menuButton}
                            onPress={() => setSidebarOpen(true)}
                        >
                            <Ionicons name="menu" size={responsiveStyles.iconSize} color={theme.text} />
                        </TouchableOpacity>
                        
                        <View style={styles.headerContent}>
                            <Text style={[
                                styles.headerTitle, 
                                { 
                                    color: theme.text,
                                    fontSize: responsiveStyles.titleSize,
                                    fontFamily: fonts.semiBold,
                                    fontWeight: '600',
                                }
                            ]}>
                                Dashboard{' '}
                                <Text style={[
                                    {
                                        fontFamily: fonts.serifItalic,
                                        fontStyle: 'italic',
                                        color: theme.primary,
                                    }
                                ]}>
                                    Principal
                                </Text>
                            </Text>
                        </View>
                        
                        <TouchableOpacity
                            style={styles.themeToggle}
                            onPress={() => setIsDark(!isDark)}
                        >
                            <Ionicons 
                                name={isDark ? "sunny" : "moon"} 
                                size={responsiveStyles.iconSize} 
                                color={theme.text} 
                            />
                        </TouchableOpacity>
                    </View>

                    {/* Contenido principal móvil */}
                    <View style={[
                        styles.mobileContent,
                        {
                            backgroundColor: theme.background,
                            padding: responsiveStyles.containerPadding,
                        }
                    ]}>
                        <ActiveModuleComponent 
                            isDark={isDark} 
                            theme={theme} 
                            responsiveStyles={responsiveStyles}
                            fonts={fonts}
                            userRole={user?.rol || 'admin'}
                            onBack={() => setActiveModule('dashboard')}
                        />
                    </View>

                    {/* Sidebar móvil (Overlay) */}
                    {sidebarOpen && (
                        <View style={styles.sidebarOverlay}>
                            <TouchableOpacity
                                style={styles.sidebarBackdrop}
                                activeOpacity={1}
                                onPress={() => setSidebarOpen(false)}
                            />
                            
                            <View style={[
                                styles.mobileSidebar,
                                {
                                    backgroundColor: theme.surface,
                                    borderRightColor: theme.border,
                                }
                            ]}>
                                {/* Header del sidebar móvil */}
                                <View style={[styles.sidebarHeader, { borderBottomColor: theme.border }]}>
                                    <View style={styles.userInfo}>
                                        <View style={[
                                            styles.userAvatar,
                                            { backgroundColor: theme.primary }
                                        ]}>
                                            <Text style={[
                                                styles.userAvatarText,
                                                {
                                                    fontSize: scale(16),
                                                    fontFamily: fonts.semiBold,
                                                    fontWeight: '600',
                                                    color: '#fff',
                                                }
                                            ]}>
                                                {(user?.nombre || 'Admin')[0].toUpperCase()}
                                            </Text>
                                        </View>
                                        <View>
                                            <Text style={[
                                                styles.userName, 
                                                { 
                                                    color: theme.text,
                                                    fontSize: scale(16),
                                                    fontFamily: fonts.semiBold,
                                                    fontWeight: '600',
                                                }
                                            ]}>
                                                {user?.nombre || 'Admin'}
                                            </Text>
                                            <Text style={[
                                                styles.userRole, 
                                                { 
                                                    color: theme.textSecondary,
                                                    fontSize: scale(12),
                                                    fontFamily: fonts.regular,
                                                }
                                            ]}>
                                                {user?.rol === 'admin' ? 'Administrador' : 'Coordinador'}
                                            </Text>
                                        </View>
                                    </View>
                                    
                                    <TouchableOpacity
                                        onPress={() => setSidebarOpen(false)}
                                        style={styles.closeButton}
                                    >
                                        <Ionicons name="close" size={responsiveStyles.iconSize} color={theme.text} />
                                    </TouchableOpacity>
                                </View>

                                {/* Menu items móvil */}
                                <ScrollView 
                                    style={styles.menuContainer}
                                    showsVerticalScrollIndicator={false}
                                >
                                    {modules.map((module) => (
                                        <MenuItem
                                            key={module.id}
                                            icon={module.icon}
                                            title={module.title}
                                            subtitle={module.subtitle}
                                            badge={module.badge}
                                            color={module.color}
                                            isActive={activeModule === module.id}
                                            onPress={() => {
                                                setActiveModule(module.id);
                                                setSidebarOpen(false);
                                            }}
                                            theme={theme}
                                            responsiveStyles={responsiveStyles}
                                            fonts={fonts}
                                        />
                                    ))}
                                    
                                    {/* Logout Button móvil */}
                                    <TouchableOpacity
                                        style={[
                                            styles.logoutButton,
                                            {
                                                backgroundColor: '#ef444420',
                                                borderColor: '#ef444440',
                                                marginTop: spacing(20),
                                                borderRadius: spacing(12),
                                                padding: spacing(16),
                                                flexDirection: 'row',
                                                alignItems: 'center',
                                                borderWidth: 1,
                                            }
                                        ]}
                                        onPress={() => {
                                            setSidebarOpen(false);
                                            logout();
                                        }}
                                    >
                                        <Ionicons name="log-out-outline" size={scale(20)} color="#ef4444" />
                                        <Text style={[
                                            styles.logoutText,
                                            {
                                                color: '#ef4444',
                                                fontSize: scale(14),
                                                fontFamily: fonts.semiBold,
                                                fontWeight: '600',
                                                marginLeft: spacing(12),
                                            }
                                        ]}>
                                            Cerrar Sesión
                                        </Text>
                                    </TouchableOpacity>
                                </ScrollView>
                            </View>
                        </View>
                    )}
                </>
            )}
        </SafeAreaView>
                <StatusBar
                    barStyle={isDark ? "light-content" : "dark-content"}
                    backgroundColor={theme.surface}
                />
                
                {/* Header móvil */}
                <View style={[
                    styles.mobileHeader, 
                    { 
                        backgroundColor: theme.surface,
                        height: responsiveStyles.headerHeight,
                        paddingHorizontal: responsiveStyles.containerPadding,
                        borderBottomColor: theme.border,
                        shadowColor: theme.shadow,
                    }
                ]}>
                    <TouchableOpacity
                        style={styles.menuButton}
                        onPress={() => setSidebarOpen(true)}
                    >
                        <Ionicons name="menu" size={responsiveStyles.iconSize} color={theme.text} />
                    </TouchableOpacity>
                    
                    <View style={styles.headerContent}>
                        <Text style={[
                            styles.headerTitle, 
                            { 
                                color: theme.text,
                                fontSize: responsiveStyles.titleSize,
                                fontFamily: fonts.semiBold,
                                fontWeight: '600',
                            }
                        ]}>
                            Dashboard{' '}
                            <Text style={[
                                {
                                    fontFamily: fonts.serifItalic,
                                    fontStyle: 'italic',
                                    color: theme.primary,
                                }
                            ]}>
                                Principal
                            </Text>
                        </Text>
                    </View>
                    
                    <TouchableOpacity
                        style={styles.themeToggle}
                        onPress={() => setIsDark(!isDark)}
                    >
                        <Ionicons 
                            name={isDark ? "sunny" : "moon"} 
                            size={responsiveStyles.iconSize} 
                            color={theme.text} 
                        />
                    </TouchableOpacity>
                </View>

                {/* Contenido principal */}
                <View style={[
                    styles.mainContent,
                    {
                        backgroundColor: theme.background,
                        padding: responsiveStyles.containerPadding,
                    }
                ]}>
                    <ActiveModuleComponent 
                        isDark={isDark} 
                        theme={theme} 
                        responsiveStyles={responsiveStyles}
                        fonts={fonts}
                        userRole={user?.rol || 'admin'}
                        onBack={() => setActiveModule('dashboard')}
                    />
                </View>

                {/* Sidebar móvil (Overlay) */}
                {sidebarOpen && (
                    <View style={styles.sidebarOverlay}>
                        <TouchableOpacity
                            style={styles.sidebarBackdrop}
                            activeOpacity={1}
                            onPress={() => setSidebarOpen(false)}
                        />
                        
                        <View style={[
                            styles.sidebar,
                            {
                                backgroundColor: theme.surface,
                                width: responsiveStyles.sidebarWidth,
                                paddingTop: responsiveStyles.containerPadding,
                                borderRightColor: theme.border,
                            }
                        ]}>
                            {/* Header del sidebar */}
                            <View style={[
                                styles.sidebarHeader,
                                { paddingHorizontal: responsiveStyles.containerPadding }
                            ]}>
                                <View style={styles.userInfo}>
                                    <View style={[styles.userAvatar, { backgroundColor: theme.primary }]}>
                                        <Text style={[styles.userAvatarText, { fontSize: scale(16) }]}>
                                            {user?.nombre?.charAt(0).toUpperCase() || 'A'}
                                        </Text>
                                    </View>
                                    <View>
                                        <Text style={[
                                            styles.userName, 
                                            { 
                                                color: theme.text,
                                                fontSize: scale(16),
                                                fontFamily: fonts.semiBold,
                                                fontWeight: '600',
                                            }
                                        ]}>
                                            {user?.nombre || 'Admin'}
                                        </Text>
                                        <Text style={[
                                            styles.userRole, 
                                            { 
                                                color: theme.textSecondary,
                                                fontSize: scale(12),
                                                fontFamily: fonts.regular,
                                            }
                                        ]}>
                                            {user?.rol || 'Administrador'}
                                        </Text>
                                    </View>
                                </View>
                                
                                <TouchableOpacity
                                    onPress={() => setSidebarOpen(false)}
                                    style={styles.closeButton}
                                >
                                    <Ionicons name="close" size={responsiveStyles.iconSize} color={theme.text} />
                                </TouchableOpacity>
                            </View>

                            {/* Menu items */}
                            <ScrollView 
                                style={styles.menuContainer}
                                showsVerticalScrollIndicator={false}
                            >
                                {modules.map((module) => (
                                    <MenuItem
                                        key={module.id}
                                        icon={module.icon}
                                        title={module.title}
                                        subtitle={module.subtitle}
                                        badge={module.badge}
                                        color={module.color}
                                        isActive={activeModule === module.id}
                                        onPress={() => {
                                            setActiveModule(module.id);
                                            setSidebarOpen(false);
                                        }}
                                        theme={theme}
                                        responsiveStyles={responsiveStyles}
                                        fonts={fonts}
                                    />
                                ))}
                                
                                {/* Logout button */}
                                <TouchableOpacity
                                    style={[
                                        styles.logoutButton,
                                        {
                                            marginTop: spacing(20),
                                            backgroundColor: `${theme.primary}15`,
                                            borderColor: theme.border,
                                            paddingVertical: spacing(12),
                                            paddingHorizontal: responsiveStyles.containerPadding,
                                        }
                                    ]}
                                    onPress={() => {
                                        Alert.alert(
                                            'Cerrar Sesión',
                                            '¿Estás seguro de que quieres cerrar sesión?',
                                            [
                                                { text: 'Cancelar', style: 'cancel' },
                                                { text: 'Cerrar Sesión', style: 'destructive', onPress: logout },
                                            ]
                                        );
                                    }}
                                >
                                    <Ionicons name="log-out-outline" size={responsiveStyles.iconSize} color="#ef4444" />
                                    <Text style={[
                                        styles.logoutText,
                                        {
                                            fontSize: scale(14),
                                            color: '#ef4444',
                                            fontFamily: fonts.medium,
                                            fontWeight: '600',
                                        }
                                    ]}>
                                        Cerrar Sesión
                                    </Text>
                                </TouchableOpacity>
                            </ScrollView>
                        </View>
                    </View>
                </>
            )}
        </SafeAreaView>
        </SafeAreaProvider>
    );
};

// Componente MenuItem responsivo
const MenuItem: React.FC<MenuItemProps & { 
    theme: any, 
    responsiveStyles: any,
    fonts: any 
}> = ({ 
    icon, 
    title, 
    subtitle, 
    badge, 
    color, 
    isActive, 
    onPress, 
    theme,
    responsiveStyles,
    fonts 
}) => {
    return (
        <TouchableOpacity
            style={[
                styles.menuItem,
                {
                    backgroundColor: isActive ? `${color}15` : 'transparent',
                    borderLeftColor: isActive ? color : 'transparent',
                    paddingVertical: responsiveStyles.itemSpacing,
                    paddingHorizontal: responsiveStyles.containerPadding,
                    marginBottom: responsiveStyles.itemSpacing / 2,
                }
            ]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <View style={[styles.menuItemIcon, { backgroundColor: `${color}20` }]}>
                <Ionicons name={icon as any} size={responsiveStyles.iconSize} color={color} />
            </View>
            
            <View style={styles.menuItemContent}>
                <View style={styles.menuItemHeader}>
                    <Text style={[
                        styles.menuItemTitle,
                        {
                            color: isActive ? color : theme.text,
                            fontSize: responsiveStyles.menuItemSize,
                            fontFamily: isActive ? fonts.semiBold : fonts.medium,
                            fontWeight: isActive ? '600' : '500',
                        }
                    ]}>
                        {title}
                    </Text>
                    {badge && badge > 0 && (
                        <View style={[
                            styles.menuBadge,
                            {
                                backgroundColor: color,
                                minWidth: responsiveStyles.badgeSize,
                                height: responsiveStyles.badgeSize,
                            }
                        ]}>
                            <Text style={[
                                styles.menuBadgeText,
                                { 
                                    fontSize: responsiveStyles.badgeSize * 0.6,
                                    fontFamily: fonts.bold,
                                    fontWeight: 'bold',
                                }
                            ]}>
                                {badge > 99 ? '99+' : badge}
                            </Text>
                        </View>
                    )}
                </View>
                <Text style={[
                    styles.menuItemSubtitle,
                    {
                        color: theme.textSecondary,
                        fontSize: responsiveStyles.menuSubtitleSize,
                        fontFamily: fonts.regular,
                    }
                ]}>
                    {subtitle}
                </Text>
            </View>
        </TouchableOpacity>
    );
};

// Dashboard Overview Component responsivo
const DashboardOverview: React.FC<{ 
    isDark?: boolean, 
    theme?: any, 
    responsiveStyles?: any,
    fonts?: any 
}> = ({ 
    isDark = false, 
    theme: passedTheme, 
    responsiveStyles: passedResponsiveStyles,
    fonts: passedFonts 
}) => {
    const { device, scale, spacing } = useResponsive();
    
    // Usar tema pasado o crear uno por defecto
    const theme = passedTheme || {
        background: isDark ? '#0f172a' : '#f8fafc',
        surface: isDark ? '#1e293b' : '#ffffff',
        text: isDark ? '#f1f5f9' : '#1e293b',
        textSecondary: isDark ? '#94a3b8' : '#64748b',
        cardBackground: isDark ? 'rgba(30, 41, 59, 0.8)' : 'rgba(255, 255, 255, 0.95)',
        cardBorder: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
        primary: '#1b62fc',
    };
    
    // Fuentes por defecto si no se pasan
    const fonts = passedFonts || {
        regular: Platform.select({ ios: 'System', android: 'Roboto', default: 'system' }),
        medium: Platform.select({ ios: 'System', android: 'Roboto-Medium', default: 'system' }),
        semiBold: Platform.select({ ios: 'System', android: 'Roboto', default: 'system' }),
        bold: Platform.select({ ios: 'System', android: 'Roboto-Bold', default: 'system' }),
        serifItalic: Platform.select({ ios: 'Times New Roman', android: 'serif', default: 'serif' }),
    };
    
    const stats = [
        { title: 'Total Productos', value: '1,248', change: '+12%', color: '#f59e0b', icon: 'cube-outline' },
        { title: 'Categorías', value: '24', change: '+2%', color: '#10b981', icon: 'folder-outline' },
        { title: 'Usuarios Activos', value: '8', change: '0%', color: '#ef4444', icon: 'people-outline' },
        { title: 'Reportes', value: '156', change: '+25%', color: '#06b6d4', icon: 'bar-chart-outline' },
    ];

    // Grid responsivo dinámico
    const getGridConfig = () => {
        if (device.isXSmall || device.isSmall) return { columns: 1, gap: spacing(12) };
        if (device.isMedium) return { columns: 2, gap: spacing(16) };
        return { columns: 2, gap: spacing(20) };
    };

    const { columns, gap } = getGridConfig();

    return (
        <ScrollView 
            style={[styles.dashboardContainer, { backgroundColor: theme.background }]}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: spacing(20) }}
        >
            {/* Stats Grid */}
            <View style={[styles.statsGrid, { gap }]}>
                {stats.map((stat, index) => (
                    <View 
                        key={index}
                        style={[
                            styles.statCard,
                            {
                                width: columns === 1 ? '100%' : `${(100 - 2) / columns}%`,
                                backgroundColor: theme.cardBackground,
                                borderRadius: spacing(12),
                                padding: spacing(16),
                                borderWidth: 1,
                                borderColor: theme.cardBorder,
                                shadowColor: isDark ? '#000' : '#000',
                                shadowOffset: { width: 0, height: 2 },
                                shadowOpacity: isDark ? 0.3 : 0.1,
                                shadowRadius: 4,
                                elevation: 3,
                            }
                        ]}
                    >
                        <View style={styles.statHeader}>
                            <View style={[
                                styles.statIcon,
                                {
                                    backgroundColor: `${stat.color}20`,
                                    width: scale(40),
                                    height: scale(40),
                                    borderRadius: scale(20),
                                }
                            ]}>
                                <Ionicons name={stat.icon as any} size={scale(20)} color={stat.color} />
                            </View>
                            <View style={[
                                styles.statBadge,
                                {
                                    backgroundColor: stat.change.includes('+') ? '#10b98120' : '#06b6d420',
                                    paddingHorizontal: spacing(8),
                                    paddingVertical: spacing(4),
                                    borderRadius: spacing(12),
                                }
                            ]}>
                                <Text style={[
                                    styles.statBadgeText,
                                    {
                                        color: stat.change.includes('+') ? '#10b981' : '#06b6d4',
                                        fontSize: scale(10),
                                        fontFamily: fonts.bold,
                                        fontWeight: '600',
                                    }
                                ]}>
                                    {stat.change}
                                </Text>
                            </View>
                        </View>
                        
                        <Text style={[
                            styles.statValue,
                            {
                                color: theme.text,
                                fontSize: scale(24),
                                fontFamily: fonts.bold,
                                fontWeight: 'bold',
                                marginTop: spacing(8),
                            }
                        ]}>
                            {stat.value}
                        </Text>
                        <Text style={[
                            styles.statTitle,
                            {
                                color: theme.textSecondary,
                                fontSize: scale(12),
                                fontFamily: fonts.regular,
                                marginTop: spacing(4),
                            }
                        ]}>
                            {stat.title}
                        </Text>
                    </View>
                ))}
            </View>

            {/* Quick Actions */}
            <View style={[
                styles.quickActionsContainer,
                {
                    marginTop: gap,
                    backgroundColor: theme.cardBackground,
                    borderRadius: spacing(12),
                    padding: spacing(16),
                    borderWidth: 1,
                    borderColor: theme.cardBorder,
                    shadowColor: isDark ? '#000' : '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: isDark ? 0.3 : 0.1,
                    shadowRadius: 4,
                    elevation: 3,
                }
            ]}>
                <Text style={[
                    styles.quickActionsTitle,
                    {
                        color: theme.text,
                        fontSize: scale(18),
                        fontFamily: fonts.semiBold,
                        fontWeight: '600',
                        marginBottom: spacing(16),
                    }
                ]}>
                    ⚡ Acciones{' '}
                    <Text style={[
                        {
                            fontFamily: fonts.serifItalic,
                            fontStyle: 'italic',
                            color: theme.primary,
                        }
                    ]}>
                        Rápidas
                    </Text>
                </Text>
                
                <View style={[styles.quickActionsGrid, { gap: gap / 2 }]}>
                    <TouchableOpacity style={[
                        styles.quickAction,
                        {
                            flex: 1,
                            backgroundColor: isDark ? '#10b98120' : '#10b98115',
                            borderRadius: spacing(8),
                            padding: spacing(12),
                            alignItems: 'center',
                            borderWidth: 1,
                            borderColor: isDark ? '#10b98140' : '#10b98130',
                        }
                    ]}>
                        <Ionicons name="add-circle-outline" size={scale(20)} color="#10b981" />
                        <Text style={[
                            styles.quickActionText,
                            {
                                color: '#10b981',
                                fontSize: scale(12),
                                fontFamily: fonts.semiBold,
                                fontWeight: '600',
                                marginTop: spacing(4),
                                textAlign: 'center',
                            }
                        ]}>
                            Nuevo Producto
                        </Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity style={[
                        styles.quickAction,
                        {
                            flex: 1,
                            backgroundColor: isDark ? '#f59e0b20' : '#f59e0b15',
                            borderRadius: spacing(8),
                            padding: spacing(12),
                            alignItems: 'center',
                            borderWidth: 1,
                            borderColor: isDark ? '#f59e0b40' : '#f59e0b30',
                        }
                    ]}>
                        <Ionicons name="folder-open-outline" size={scale(20)} color="#f59e0b" />
                        <Text style={[
                            styles.quickActionText,
                            {
                                color: '#f59e0b',
                                fontSize: scale(12),
                                fontFamily: fonts.semiBold,
                                fontWeight: '600',
                                marginTop: spacing(4),
                                textAlign: 'center',
                            }
                        ]}>
                            Nueva Categoría
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    mobileHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        elevation: 4,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    menuButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerContent: {
        flex: 1,
        alignItems: 'center',
    },
    headerTitle: {
        fontWeight: '600',
    },
    themeToggle: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    mainContent: {
        flex: 1,
    },
    sidebarOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1000,
    },
    sidebarBackdrop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    sidebar: {
        position: 'absolute',
        top: 0,
        left: 0,
        bottom: 0,
        borderRightWidth: 1,
        shadowOffset: { width: 2, height: 0 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 10,
    },
    sidebarHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    userAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    userAvatarText: {
        color: '#ffffff',
        fontWeight: 'bold',
    },
    userName: {
        fontWeight: '600',
    },
    userRole: {
        fontWeight: '400',
    },
    closeButton: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    menuContainer: {
        flex: 1,
        paddingTop: 20,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        borderLeftWidth: 3,
        borderRadius: 8,
        marginHorizontal: 8,
    },
    menuItemIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    menuItemContent: {
        flex: 1,
    },
    menuItemHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    menuItemTitle: {
        flex: 1,
    },
    menuBadge: {
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 6,
    },
    menuBadgeText: {
        color: '#ffffff',
        fontWeight: 'bold',
    },
    menuItemSubtitle: {
        marginTop: 2,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 8,
        borderWidth: 1,
        marginHorizontal: 16,
        marginBottom: 20,
    },
    logoutText: {
        marginLeft: 8,
        fontWeight: '600',
    },
    dashboardContainer: {
        flex: 1,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    statCard: {
        marginBottom: 16,
    },
    statHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    statIcon: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    statBadge: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    statBadgeText: {},
    statValue: {},
    statTitle: {},
    quickActionsContainer: {},
    quickActionsTitle: {},
    quickActionsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    quickAction: {},
    quickActionText: {},
    
    // Nuevos estilos para layout responsivo
    desktopLayout: {
        flex: 1,
        flexDirection: 'row',
    },
    desktopSidebar: {
        width: 280,
        borderRightWidth: 1,
        shadowOffset: { width: 2, height: 0 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },
    desktopContent: {
        flex: 1,
    },
    mobileContent: {
        flex: 1,
    },
    mobileSidebar: {
        position: 'absolute',
        top: 0,
        left: 0,
        bottom: 0,
        width: 280,
        borderRightWidth: 1,
        shadowOffset: { width: 2, height: 0 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 10,
    },
    logoutButton: {
        marginTop: 20,
        marginHorizontal: 8,
    },
    logoutText: {
        marginLeft: 12,
    },
});

export default MobilePerfectDashboard;
