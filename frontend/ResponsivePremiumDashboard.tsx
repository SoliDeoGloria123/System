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
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import ShaderBackground from './components/ShaderBackground';
import ModernCard from './components/ModernCard';
import ModernBadge from './components/ModernBadge';
import ModernButton from './components/ModernButton';
import { Ionicons } from '@expo/vector-icons';

// Import all modern modules
import ModernCategoriesModule from './ModernCategoriesModule';
import ModernProductsModule from './ModernProductsModule';
import ModernUsersModule from './ModernUsersModule';
import ModernSubcategoriesModule from './ModernSubcategoriesModule';
import ModernReportsModule from './ModernReportsModule';
import ModernSettingsModule from './ModernSettingsModule';

import { useAuth } from './SimpleAuthContext';

const { width, height } = Dimensions.get('window');

// Responsive breakpoints
const isSmallPhone = width < 375;
const isMediumPhone = width >= 375 && width < 414;
const isLargePhone = width >= 414 && width < 768;
const isTablet = width >= 768 && width < 1024;
const isDesktop = width >= 1024;

interface MenuItemProps {
    icon: string;
    title: string;
    subtitle: string;
    onPress: () => void;
    badge?: number;
    color?: string;
    isActive?: boolean;
    isCollapsed?: boolean;
}

interface Module {
    id: string;
    title: string;
    subtitle: string;
    icon: string;
    color: string;
    badge?: number;
    component: React.ComponentType<any>;
    requiredRole?: string[];
}

const ResponsivePremiumDashboardContent: React.FC = () => {
    const { colors, isDark, toggleTheme } = useTheme();
    const { user, logout } = useAuth();
    
    const [activeModule, setActiveModule] = useState<string>('dashboard');
    const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(isSmallPhone || isMediumPhone);
    const [sidebarOpen, setSidebarOpen] = useState<boolean>(false); // Para mobile overlay

    // Auto-collapse sidebar on small screens
    useEffect(() => {
        const shouldCollapse = isSmallPhone || isMediumPhone;
        setSidebarCollapsed(shouldCollapse);
        if (shouldCollapse) {
            setSidebarOpen(false);
        }
    }, []);

    const modules: Module[] = [
        {
            id: 'dashboard',
            title: 'Panel Principal',
            subtitle: 'Vista general del sistema',
            icon: 'speedometer',
            color: '#1b62fc',
            component: () => <DashboardOverview />,
        },
        {
            id: 'categories',
            title: 'Categorías',
            subtitle: 'Gestión de categorías',
            icon: 'folder',
            color: '#10b981',
            badge: 5,
            component: ModernCategoriesModule,
        },
        {
            id: 'subcategories',
            title: 'Subcategorías',
            subtitle: 'Gestión de subcategorías',
            icon: 'folder-open',
            color: '#8b5cf6',
            badge: 12,
            component: ModernSubcategoriesModule,
        },
        {
            id: 'products',
            title: 'Productos',
            subtitle: 'Inventario de productos',
            icon: 'cube',
            color: '#f59e0b',
            badge: 248,
            component: ModernProductsModule,
        },
        {
            id: 'users',
            title: 'Usuarios',
            subtitle: 'Gestión de usuarios',
            icon: 'people',
            color: '#ef4444',
            badge: 3,
            component: ModernUsersModule,
            requiredRole: ['admin'],
        },
        {
            id: 'reports',
            title: 'Reportes',
            subtitle: 'Análisis y estadísticas',
            icon: 'bar-chart',
            color: '#06b6d4',
            component: ModernReportsModule,
        },
        {
            id: 'settings',
            title: 'Configuración',
            subtitle: 'Ajustes del sistema',
            icon: 'settings',
            color: '#64748b',
            component: ModernSettingsModule,
        },
    ];

    // Filter modules based on user role
    const availableModules = modules.filter(module => {
        if (!module.requiredRole) return true;
        return module.requiredRole.includes(user?.role || '');
    });

    const getResponsiveStyles = () => {
        return {
            // Sidebar dimensions
            sidebarWidth: {
                collapsed: isDesktop ? 80 : 70,
                expanded: isDesktop ? 320 : isTablet ? 280 : width * 0.75,
            },
            // Content padding
            contentPadding: isDesktop ? 32 : isTablet ? 24 : 16,
            // Grid layout
            gridColumns: isDesktop ? 4 : isTablet ? 3 : isLargePhone ? 2 : 1,
            // Card spacing
            cardSpacing: isDesktop ? 24 : isTablet ? 20 : 16,
            // Typography
            headerSize: isDesktop ? 32 : isTablet ? 28 : 24,
            subtitleSize: isDesktop ? 18 : isTablet ? 16 : 14,
            // Heights
            headerHeight: isDesktop ? 80 : isTablet ? 70 : 60,
        };
    };

    const responsiveStyles = getResponsiveStyles();

    const MenuItem: React.FC<MenuItemProps> = ({ 
        icon, 
        title, 
        subtitle, 
        onPress, 
        badge, 
        color = '#1b62fc',
        isActive = false,
        isCollapsed = false 
    }) => {
        return (
            <TouchableOpacity
                style={[
                    styles.menuItem,
                    {
                        backgroundColor: isActive ? `${color}15` : 'transparent',
                        borderLeftWidth: isActive ? 3 : 0,
                        borderLeftColor: color,
                        paddingVertical: isCollapsed ? 16 : 12,
                        marginHorizontal: isCollapsed ? 8 : 12,
                        borderRadius: isCollapsed ? 12 : 8,
                    }
                ]}
                onPress={onPress}
                activeOpacity={0.7}
            >
                <View style={styles.menuItemContent}>
                    <View style={[styles.menuItemIcon, { backgroundColor: `${color}20` }]}>
                        <Ionicons name={icon as any} size={20} color={color} />
                    </View>
                    
                    {!isCollapsed && (
                        <View style={styles.menuItemText}>
                            <Text style={[styles.menuItemTitle, { color: isActive ? color : 'white' }]}>
                                {title}
                            </Text>
                            <Text style={styles.menuItemSubtitle}>
                                {subtitle}
                            </Text>
                        </View>
                    )}
                    
                    {badge && badge > 0 && (
                        <View style={[
                            styles.menuBadge,
                            isCollapsed && styles.menuBadgeCollapsed
                        ]}>
                            <ModernBadge variant="info">
                                {badge > 99 ? '99+' : badge.toString()}
                            </ModernBadge>
                        </View>
                    )}
                </View>
            </TouchableOpacity>
        );
    };

    const handleLogout = () => {
        Alert.alert(
            'Cerrar Sesión',
            '¿Estás seguro de que quieres cerrar sesión?',
            [
                { text: 'Cancelar', style: 'cancel' },
                { 
                    text: 'Cerrar Sesión', 
                    style: 'destructive',
                    onPress: logout 
                },
            ]
        );
    };

    const ActiveModuleComponent = modules.find(m => m.id === activeModule)?.component || (() => <DashboardOverview />);

    const toggleSidebar = () => {
        if (isSmallPhone || isMediumPhone) {
            setSidebarOpen(!sidebarOpen);
        } else {
            setSidebarCollapsed(!sidebarCollapsed);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
            <ShaderBackground />
            
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.layout}>
                    {/* Mobile Overlay */}
                    {sidebarOpen && (isSmallPhone || isMediumPhone) && (
                        <TouchableOpacity
                            style={styles.overlay}
                            onPress={() => setSidebarOpen(false)}
                            activeOpacity={1}
                        />
                    )}
                    
                    {/* Sidebar */}
                    <View 
                        style={[
                            styles.sidebar,
                            {
                                width: sidebarCollapsed 
                                    ? responsiveStyles.sidebarWidth.collapsed 
                                    : responsiveStyles.sidebarWidth.expanded,
                                transform: [{ 
                                    translateX: (isSmallPhone || isMediumPhone) && !sidebarOpen 
                                        ? -responsiveStyles.sidebarWidth.expanded 
                                        : 0 
                                }],
                                position: (isSmallPhone || isMediumPhone) ? 'absolute' : 'relative',
                                zIndex: (isSmallPhone || isMediumPhone) ? 1000 : 1,
                            }
                        ]}
                    >
                        {/* Sidebar Header */}
                        <View style={[styles.sidebarHeader, {
                            height: responsiveStyles.headerHeight,
                            paddingHorizontal: sidebarCollapsed ? 8 : 16,
                        }]}>
                            {!sidebarCollapsed && (
                                <View style={styles.logoSection}>
                                    <View style={styles.logoIcon}>
                                        <Ionicons name="cube" size={24} color="#1b62fc" />
                                    </View>
                                    <Text style={styles.logoText}>
                                        Sistema <Text style={styles.logoHighlight}>Inventario</Text>
                                    </Text>
                                </View>
                            )}
                            
                            <TouchableOpacity
                                style={[styles.toggleButton, {
                                    marginLeft: sidebarCollapsed ? 0 : 'auto',
                                }]}
                                onPress={toggleSidebar}
                            >
                                <Ionicons 
                                    name={sidebarCollapsed ? "chevron-forward" : "chevron-back"} 
                                    size={20} 
                                    color="white" 
                                />
                            </TouchableOpacity>
                        </View>
                        
                        {/* Navigation Menu */}
                        <ScrollView 
                            style={styles.menuContainer}
                            showsVerticalScrollIndicator={false}
                        >
                            <View style={styles.menuSection}>
                                {availableModules.map((module) => (
                                    <MenuItem
                                        key={module.id}
                                        icon={module.icon}
                                        title={module.title}
                                        subtitle={module.subtitle}
                                        color={module.color}
                                        badge={module.badge}
                                        isActive={activeModule === module.id}
                                        isCollapsed={sidebarCollapsed}
                                        onPress={() => {
                                            setActiveModule(module.id);
                                            if (isSmallPhone || isMediumPhone) {
                                                setSidebarOpen(false);
                                            }
                                        }}
                                    />
                                ))}
                            </View>
                        </ScrollView>
                        
                        {/* User Section */}
                        <View style={[styles.userSection, {
                            paddingHorizontal: sidebarCollapsed ? 8 : 16,
                        }]}>
                            {!sidebarCollapsed && (
                                <View style={styles.userInfo}>
                                    <View style={styles.userAvatar}>
                                        <Ionicons name="person" size={20} color="#1b62fc" />
                                    </View>
                                    <View style={styles.userDetails}>
                                        <Text style={styles.userName}>{user?.username || 'Usuario'}</Text>
                                        <Text style={styles.userRole}>{user?.role || 'Sin rol'}</Text>
                                    </View>
                                </View>
                            )}
                            
                            <TouchableOpacity
                                style={[styles.logoutButton, {
                                    width: sidebarCollapsed ? 40 : 'auto',
                                    justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                                    paddingHorizontal: sidebarCollapsed ? 0 : 12,
                                }]}
                                onPress={handleLogout}
                            >
                                <Ionicons name="log-out" size={20} color="#ef4444" />
                                {!sidebarCollapsed && (
                                    <Text style={styles.logoutText}>Cerrar Sesión</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                    
                    {/* Main Content */}
                    <View style={[styles.mainContent, {
                        marginLeft: (isSmallPhone || isMediumPhone) ? 0 : (
                            sidebarCollapsed 
                                ? responsiveStyles.sidebarWidth.collapsed 
                                : responsiveStyles.sidebarWidth.expanded
                        ),
                        padding: responsiveStyles.contentPadding,
                    }]}>
                        {/* Header */}
                        <View style={[styles.header, {
                            height: responsiveStyles.headerHeight,
                            marginBottom: responsiveStyles.cardSpacing,
                        }]}>
                            {(isSmallPhone || isMediumPhone) && (
                                <TouchableOpacity
                                    style={styles.mobileMenuButton}
                                    onPress={toggleSidebar}
                                >
                                    <Ionicons name="menu" size={24} color="white" />
                                </TouchableOpacity>
                            )}
                            
                            <View style={styles.headerContent}>
                                <Text style={[styles.headerTitle, {
                                    fontSize: responsiveStyles.headerSize,
                                }]}>
                                    {modules.find(m => m.id === activeModule)?.title || 'Panel Principal'}
                                </Text>
                                <Text style={[styles.headerSubtitle, {
                                    fontSize: responsiveStyles.subtitleSize,
                                }]}>
                                    {modules.find(m => m.id === activeModule)?.subtitle || 'Vista general del sistema'}
                                </Text>
                            </View>
                            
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
                        
                        {/* Active Module Content */}
                        <View style={styles.moduleContent}>
                            <ActiveModuleComponent />
                        </View>
                    </View>
                </View>
            </SafeAreaView>
        </View>
    );
};

// Dashboard Overview Component
const DashboardOverview: React.FC = () => {
    const stats = [
        { title: 'Total Productos', value: '1,248', change: '+12%', color: '#f59e0b', icon: 'cube' },
        { title: 'Categorías', value: '24', change: '+2%', color: '#10b981', icon: 'folder' },
        { title: 'Usuarios Activos', value: '8', change: '0%', color: '#ef4444', icon: 'people' },
        { title: 'Reportes Generados', value: '156', change: '+25%', color: '#06b6d4', icon: 'bar-chart' },
    ];

    const getResponsiveGrid = () => {
        const gridColumns = isDesktop ? 4 : isTablet ? 2 : 1;
        return {
            columns: gridColumns,
            gap: isDesktop ? 24 : isTablet ? 20 : 16,
        };
    };

    const grid = getResponsiveGrid();

    return (
        <ScrollView showsVerticalScrollIndicator={false}>
            {/* Stats Grid */}
            <View style={[styles.statsGrid, {
                gap: grid.gap,
            }]}>
                {stats.map((stat, index) => (
                    <View 
                        key={index} 
                        style={[
                            styles.statCardContainer,
                            {
                                width: grid.columns === 1 ? '100%' : 
                                       grid.columns === 2 ? `${(100 - 2) / 2}%` :
                                       `${(100 - 6) / 4}%`,
                            }
                        ]}
                    >
                        <ModernCard variant="glass" style={styles.statCard}>
                            <View style={styles.statHeader}>
                                <View style={[styles.statIcon, { backgroundColor: `${stat.color}20` }]}>
                                    <Ionicons name={stat.icon as any} size={24} color={stat.color} />
                                </View>
                                <ModernBadge variant={stat.change.includes('+') ? 'success' : 'info'}>
                                    {stat.change}
                                </ModernBadge>
                            </View>
                            
                            <Text style={styles.statValue}>{stat.value}</Text>
                            <Text style={styles.statTitle}>{stat.title}</Text>
                        </ModernCard>
                    </View>
                ))}
            </View>

            {/* Quick Actions */}
            <ModernCard variant="glass" style={[styles.quickActionsCard, { marginTop: grid.gap }] as any}>
                <Text style={styles.quickActionsTitle}>
                    ⚡ <Text style={styles.quickActionsHighlight}>Acciones Rápidas</Text>
                </Text>
                
                <View style={[styles.quickActionsGrid, { gap: grid.gap / 2 }]}>
                    <ModernButton variant="secondary" size="md" style={styles.quickActionButton}>
                        <View style={styles.quickActionContent}>
                            <Ionicons name="add-circle" size={20} color="#10b981" />
                            <Text style={styles.quickActionText}>Nuevo Producto</Text>
                        </View>
                    </ModernButton>
                    
                    <ModernButton variant="secondary" size="md" style={styles.quickActionButton}>
                        <View style={styles.quickActionContent}>
                            <Ionicons name="download" size={20} color="#1b62fc" />
                            <Text style={styles.quickActionText}>Exportar Datos</Text>
                        </View>
                    </ModernButton>
                    
                    <ModernButton variant="secondary" size="md" style={styles.quickActionButton}>
                        <View style={styles.quickActionContent}>
                            <Ionicons name="analytics" size={20} color="#f59e0b" />
                            <Text style={styles.quickActionText}>Ver Reportes</Text>
                        </View>
                    </ModernButton>
                </View>
            </ModernCard>
        </ScrollView>
    );
};

// Main Component with Theme Provider
const ResponsivePremiumDashboard: React.FC = () => {
    return (
        <SafeAreaProvider>
            <ThemeProvider>
                <ResponsivePremiumDashboardContent />
            </ThemeProvider>
        </SafeAreaProvider>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#111827',
    },
    safeArea: {
        flex: 1,
    },
    layout: {
        flex: 1,
        flexDirection: 'row',
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        zIndex: 999,
    },
    
    // Sidebar Styles
    sidebar: {
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderRightWidth: 1,
        borderRightColor: 'rgba(255, 255, 255, 0.12)',
    },
    sidebarHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.12)',
        paddingVertical: 16,
    },
    logoSection: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    logoIcon: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: 'rgba(27, 98, 252, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    logoText: {
        fontSize: 16,
        fontWeight: '700',
        color: 'white',
        fontFamily: 'Figtree',
    },
    logoHighlight: {
        color: '#1b62fc',
        fontFamily: 'InstrumentSerif',
        fontStyle: 'italic',
    },
    toggleButton: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    
    // Menu Styles
    menuContainer: {
        flex: 1,
        paddingVertical: 16,
    },
    menuSection: {
        gap: 4,
    },
    menuItem: {
        borderRadius: 8,
        overflow: 'hidden',
    },
    menuItemContent: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 12,
    },
    menuItemIcon: {
        width: 36,
        height: 36,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    menuItemText: {
        flex: 1,
    },
    menuItemTitle: {
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'Figtree',
        marginBottom: 2,
    },
    menuItemSubtitle: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Figtree',
    },
    menuBadge: {
        minWidth: 20,
        height: 20,
    },
    menuBadgeCollapsed: {
        position: 'absolute',
        top: 8,
        right: 8,
    },
    
    // User Section
    userSection: {
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.12)',
        paddingVertical: 16,
        gap: 12,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    userAvatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: 'rgba(27, 98, 252, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    userDetails: {
        flex: 1,
    },
    userName: {
        fontSize: 14,
        fontWeight: '600',
        color: 'white',
        fontFamily: 'Figtree',
    },
    userRole: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Figtree',
        textTransform: 'capitalize',
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 40,
        borderRadius: 8,
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        gap: 8,
    },
    logoutText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#ef4444',
        fontFamily: 'Figtree',
    },
    
    // Main Content
    mainContent: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    mobileMenuButton: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    headerContent: {
        flex: 1,
    },
    headerTitle: {
        fontWeight: '800',
        color: 'white',
        fontFamily: 'Figtree',
        marginBottom: 4,
    },
    headerSubtitle: {
        color: 'rgba(255, 255, 255, 0.7)',
        fontFamily: 'Figtree',
    },
    themeToggle: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    
    // Module Content
    moduleContent: {
        flex: 1,
    },
    
    // Dashboard Overview Styles
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    statCardContainer: {
        marginBottom: 16,
    },
    statCard: {
        padding: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.12)',
    },
    statHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    statIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statBadge: {
        minWidth: 50,
    },
    statValue: {
        fontSize: 28,
        fontWeight: '800',
        color: 'white',
        fontFamily: 'Figtree',
        marginBottom: 4,
    },
    statTitle: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.7)',
        fontFamily: 'Figtree',
        fontWeight: '500',
    },
    
    // Quick Actions
    quickActionsCard: {
        padding: 24,
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.12)',
    },
    quickActionsTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: 'white',
        fontFamily: 'Figtree',
        marginBottom: 20,
    },
    quickActionsHighlight: {
        color: '#1b62fc',
        fontFamily: 'InstrumentSerif',
        fontStyle: 'italic',
    },
    quickActionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    quickActionButton: {
        flex: 1,
        minWidth: 120,
        margin: 4,
    },
    quickActionContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    quickActionText: {
        fontSize: 14,
        fontWeight: '600',
        color: 'white',
        fontFamily: 'Figtree',
    },
});

export default ResponsivePremiumDashboard;
