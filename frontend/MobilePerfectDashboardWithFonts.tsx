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
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';

// Import all modern modules
import ModernCategoriesModule from './ModernCategoriesModule';
import ModernProductsModule from './ModernProductsModule';
import ModernUsersModule from './ModernUsersModule';
import ModernSubcategoriesModule from './ModernSubcategoriesModule';
import ModernReportsModule from './ModernReportsModule';
import ModernSettingsModule from './ModernSettingsModule';

import { useAuth } from './SimpleAuthContext';

// Prevent splash screen from auto-hiding
SplashScreen.preventAutoHideAsync();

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
    const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
    const [isDark, setIsDark] = useState<boolean>(false);

    // Cargar fuentes
    const [fontsLoaded] = useFonts({
        'Figtree-Regular': require('./assets/fonts/Figtree-Regular.ttf'),
        'Figtree-Medium': require('./assets/fonts/Figtree-Medium.ttf'),
        'Figtree-SemiBold': require('./assets/fonts/Figtree-SemiBold.ttf'),
        'Figtree-Bold': require('./assets/fonts/Figtree-Bold.ttf'),
        'InstrumentSerif-Italic': require('./assets/fonts/InstrumentSerif-Italic.ttf'),
    });

    useEffect(() => {
        if (fontsLoaded) {
            SplashScreen.hideAsync();
        }
    }, [fontsLoaded]);

    if (!fontsLoaded) {
        return null;
    }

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

    // Componente del ActiveModule actual
    const ActiveModuleComponent = modules.find(m => m.id === activeModule)?.component || DashboardOverview;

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

    // Colores del tema CORREGIDOS
    const theme = {
        // Fondos
        background: isDark ? '#0f172a' : '#ffffff',
        surface: isDark ? '#1e293b' : '#f8fafc',
        surfaceSecondary: isDark ? '#334155' : '#f1f5f9',
        primary: '#1b62fc',
        
        // Textos - CORREGIDO: En modo claro, texto debe ser oscuro
        text: isDark ? '#f1f5f9' : '#1e293b',
        textSecondary: isDark ? '#94a3b8' : '#64748b',
        textMuted: isDark ? '#64748b' : '#94a3b8',
        
        // Bordes y sombras
        border: isDark ? '#334155' : '#e2e8f0',
        shadow: isDark ? 'rgba(0, 0, 0, 0.3)' : 'rgba(0, 0, 0, 0.1)',
    };

    return (
        <SafeAreaProvider>
            <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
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
                                fontFamily: 'Figtree-SemiBold',
                            }
                        ]}>
                            Dashboard{' '}
                            <Text style={[
                                styles.headerTitleAccent,
                                { 
                                    fontFamily: 'InstrumentSerif-Italic',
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
                    <ActiveModuleComponent isDark={isDark} theme={theme} responsiveStyles={responsiveStyles} />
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
                                        <Text style={[
                                            styles.userAvatarText, 
                                            { 
                                                fontSize: scale(16),
                                                fontFamily: 'Figtree-Bold',
                                            }
                                        ]}>
                                            {user?.nombre?.charAt(0).toUpperCase() || 'A'}
                                        </Text>
                                    </View>
                                    <View>
                                        <Text style={[
                                            styles.userName, 
                                            { 
                                                color: theme.text,
                                                fontSize: scale(16),
                                                fontFamily: 'Figtree-SemiBold',
                                            }
                                        ]}>
                                            {user?.nombre || 'Admin'}
                                        </Text>
                                        <Text style={[
                                            styles.userRole, 
                                            { 
                                                color: theme.textSecondary,
                                                fontSize: scale(12),
                                                fontFamily: 'Figtree-Regular',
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
                                            fontFamily: 'Figtree-Medium',
                                        }
                                    ]}>
                                        Cerrar Sesión
                                    </Text>
                                </TouchableOpacity>
                            </ScrollView>
                        </View>
                    </View>
                )}
            </SafeAreaView>
        </SafeAreaProvider>
    );
};

// Componente MenuItem responsivo
const MenuItem: React.FC<MenuItemProps & { 
    theme: any, 
    responsiveStyles: any 
}> = ({ 
    icon, 
    title, 
    subtitle, 
    badge, 
    color, 
    isActive, 
    onPress, 
    theme,
    responsiveStyles 
}) => {
    const { scale } = useResponsive();
    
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
                            fontWeight: isActive ? '600' : '500',
                            fontFamily: isActive ? 'Figtree-SemiBold' : 'Figtree-Medium',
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
                                    fontSize: scale(10),
                                    fontFamily: 'Figtree-Bold',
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
                        fontFamily: 'Figtree-Regular',
                    }
                ]}>
                    {subtitle}
                </Text>
            </View>
        </TouchableOpacity>
    );
};

// Dashboard Overview Component responsivo
const DashboardOverview: React.FC<{ isDark: boolean, theme: any, responsiveStyles: any }> = ({ 
    isDark, 
    theme, 
    responsiveStyles 
}) => {
    const { device, scale, spacing } = useResponsive();
    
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
            style={styles.dashboardContainer}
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
                                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                                backdropFilter: 'blur(10px)',
                                borderRadius: spacing(12),
                                padding: spacing(16),
                                borderWidth: 1,
                                borderColor: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)',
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
                                        fontFamily: 'Figtree-Bold',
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
                                fontFamily: 'Figtree-Bold',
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
                                fontFamily: 'Figtree-Regular',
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
                    backgroundColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                    borderRadius: spacing(12),
                    padding: spacing(16),
                    borderWidth: 1,
                    borderColor: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)',
                }
            ]}>
                <Text style={[
                    styles.quickActionsTitle,
                    {
                        color: theme.text,
                        fontSize: scale(18),
                        fontFamily: 'Figtree-SemiBold',
                        marginBottom: spacing(16),
                    }
                ]}>
                    ⚡ Acciones{' '}
                    <Text style={[
                        styles.quickActionsTitleAccent,
                        {
                            fontFamily: 'InstrumentSerif-Italic',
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
                            backgroundColor: '#10b98120',
                            borderRadius: spacing(8),
                            padding: spacing(12),
                            alignItems: 'center',
                        }
                    ]}>
                        <Ionicons name="add-circle-outline" size={scale(20)} color="#10b981" />
                        <Text style={[
                            styles.quickActionText,
                            {
                                color: '#10b981',
                                fontSize: scale(12),
                                fontFamily: 'Figtree-SemiBold',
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
                            backgroundColor: '#f59e0b20',
                            borderRadius: spacing(8),
                            padding: spacing(12),
                            alignItems: 'center',
                        }
                    ]}>
                        <Ionicons name="folder-open-outline" size={scale(20)} color="#f59e0b" />
                        <Text style={[
                            styles.quickActionText,
                            {
                                color: '#f59e0b',
                                fontSize: scale(12),
                                fontFamily: 'Figtree-SemiBold',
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
    headerTitleAccent: {
        // Estilo para el texto en cursiva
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
    quickActionsTitleAccent: {
        // Estilo para el texto en cursiva en quick actions
    },
    quickActionsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    quickAction: {},
    quickActionText: {},
});

export default MobilePerfectDashboard;
