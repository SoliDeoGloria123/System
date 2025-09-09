import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    StyleSheet,
    Alert,
    Dimensions,
    StatusBar,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import ShaderBackground from './components/ShaderBackground';
import ModernCard from './components/ModernCard';
import ModernBadge from './components/ModernBadge';
import ModernButton from './components/ModernButton';
import { Ionicons } from '@expo/vector-icons';
import { API_CONFIG } from './config/api';
import { storageService } from './SRC/services/storage';

const { width, height } = Dimensions.get('window');

interface DashboardStats {
    totalProducts: number;
    totalCategories: number;
    totalSubcategories: number;
    totalUsers: number;
    activeProducts: number;
    lowStockProducts: number;
    recentActivity: any[];
}

interface ModernReportsModuleProps {
    userRole: 'admin' | 'coordinador';
    onBack: () => void;
}

// Modern Header Component
const ModernHeader: React.FC<{
    onBack: () => void;
    userRole: string;
}> = ({ onBack, userRole }) => {
    const { colors, isDark, toggleTheme } = useTheme();

    return (
        <View style={styles.modernHeader}>
            <View style={styles.headerContent}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity 
                        style={styles.backButton}
                        onPress={onBack}
                    >
                        <Ionicons name="chevron-back" size={24} color="white" />
                    </TouchableOpacity>
                    <View style={styles.headerTitleContainer}>
                        <Text style={styles.headerTitle}>
                            Panel de{' '}
                            <Text style={styles.headerTitleHighlight}>Reportes</Text>
                        </Text>
                        <Text style={styles.headerSubtitle}>
                            Análisis y estadísticas del sistema
                        </Text>
                    </View>
                </View>
                
                <View style={styles.headerRight}>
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
                    
                    <TouchableOpacity
                        style={styles.refreshButton}
                        onPress={() => window.location.reload()}
                    >
                        <Ionicons name="refresh" size={20} color="#1b62fc" />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

// Modern Stats Card Component
const ModernStatsCard: React.FC<{
    title: string;
    value: string | number;
    subtitle: string;
    icon: string;
    gradient: { from: string; to: string };
    trend?: { value: string; isPositive: boolean };
}> = ({ title, value, subtitle, icon, gradient, trend }) => {
    return (
        <ModernCard variant="glass" style={styles.statsCard}>
            <View style={styles.statsHeader}>
                <View style={[styles.statsIcon, { 
                    backgroundColor: `${gradient.from}20`,
                    borderColor: `${gradient.from}40`
                }]}>
                    <Ionicons name={icon as any} size={24} color={gradient.from} />
                </View>
                
                {trend && (
                    <View style={[styles.trendContainer, {
                        backgroundColor: trend.isPositive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'
                    }]}>
                        <Ionicons 
                            name={trend.isPositive ? "trending-up" : "trending-down"} 
                            size={12} 
                            color={trend.isPositive ? "#10b981" : "#ef4444"} 
                        />
                        <Text style={[styles.trendText, {
                            color: trend.isPositive ? "#10b981" : "#ef4444"
                        }]}>
                            {trend.value}
                        </Text>
                    </View>
                )}
            </View>
            
            <Text style={styles.statsValue}>{value}</Text>
            <Text style={styles.statsTitle}>{title}</Text>
            <Text style={styles.statsSubtitle}>{subtitle}</Text>
        </ModernCard>
    );
};

// Modern Chart Card Component
const ModernChartCard: React.FC<{
    title: string;
    subtitle: string;
    children: React.ReactNode;
}> = ({ title, subtitle, children }) => {
    return (
        <ModernCard variant="glass" style={styles.chartCard}>
            <View style={styles.chartHeader}>
                <View>
                    <Text style={styles.chartTitle}>{title}</Text>
                    <Text style={styles.chartSubtitle}>{subtitle}</Text>
                </View>
            </View>
            <View style={styles.chartContent}>
                {children}
            </View>
        </ModernCard>
    );
};

// Modern Activity Item Component
const ModernActivityItem: React.FC<{
    activity: {
        type: string;
        description: string;
        timestamp: string;
        user?: string;
    };
}> = ({ activity }) => {
    const getActivityIcon = (type: string) => {
        switch (type) {
            case 'product_created': return 'cube';
            case 'product_updated': return 'create';
            case 'category_created': return 'folder';
            case 'user_created': return 'person-add';
            case 'login': return 'log-in';
            default: return 'ellipse';
        }
    };

    const getActivityColor = (type: string) => {
        switch (type) {
            case 'product_created': return '#10b981';
            case 'product_updated': return '#1b62fc';
            case 'category_created': return '#f59e0b';
            case 'user_created': return '#6366f1';
            case 'login': return '#8b5cf6';
            default: return 'rgba(255, 255, 255, 0.6)';
        }
    };

    const formatTimestamp = (timestamp: string) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - date.getTime());
        const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
        
        if (diffHours < 1) return 'Hace menos de 1 hora';
        if (diffHours < 24) return `Hace ${diffHours} horas`;
        return date.toLocaleDateString();
    };

    return (
        <View style={styles.activityItem}>
            <View style={[styles.activityIcon, { backgroundColor: `${getActivityColor(activity.type)}20` }]}>
                <Ionicons 
                    name={getActivityIcon(activity.type) as any} 
                    size={16} 
                    color={getActivityColor(activity.type)} 
                />
            </View>
            <View style={styles.activityContent}>
                <Text style={styles.activityDescription}>{activity.description}</Text>
                <View style={styles.activityMeta}>
                    <Text style={styles.activityTimestamp}>
                        {formatTimestamp(activity.timestamp)}
                    </Text>
                    {activity.user && (
                        <Text style={styles.activityUser}>
                            por {activity.user}
                        </Text>
                    )}
                </View>
            </View>
        </View>
    );
};

// Main Modern Reports Module
const ModernReportsModuleContent: React.FC<ModernReportsModuleProps> = ({
    userRole,
    onBack
}) => {
    const { colors } = useTheme();
    const [stats, setStats] = useState<DashboardStats>({
        totalProducts: 0,
        totalCategories: 0,
        totalSubcategories: 0,
        totalUsers: 0,
        activeProducts: 0,
        lowStockProducts: 0,
        recentActivity: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    const fetchDashboardStats = async () => {
        try {
            setLoading(true);
            const token = await storageService.getItem('token');
            
            // Fetch products
            const productsResponse = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PRODUCTS}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            
            // Fetch categories
            const categoriesResponse = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CATEGORIES}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            
            // Fetch subcategories
            const subcategoriesResponse = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.SUBCATEGORIES}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
            
            // Fetch users (if admin)
            let usersResponse = null;
            if (userRole === 'admin') {
                usersResponse = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.USERS}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });
            }

            // Process responses
            const products = productsResponse.ok ? (await productsResponse.json()).data || [] : [];
            const categories = categoriesResponse.ok ? (await categoriesResponse.json()).data || [] : [];
            const subcategories = subcategoriesResponse.ok ? (await subcategoriesResponse.json()).data || [] : [];
            const users = usersResponse && usersResponse.ok ? (await usersResponse.json()).data || [] : [];

            // Calculate stats
            const activeProducts = products.filter((p: any) => p.status === 'active').length;
            const lowStockProducts = products.filter((p: any) => 
                p.inventory?.currentStock <= p.inventory?.minimumStock
            ).length;

            // Generate mock recent activity
            const recentActivity = [
                {
                    type: 'product_created',
                    description: 'Nuevo producto agregado al inventario',
                    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                    user: 'Juan Pérez'
                },
                {
                    type: 'product_updated',
                    description: 'Stock actualizado para múltiples productos',
                    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
                    user: 'María García'
                },
                {
                    type: 'category_created',
                    description: 'Nueva categoría creada',
                    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
                    user: 'Carlos López'
                },
                {
                    type: 'login',
                    description: 'Acceso al sistema registrado',
                    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
                    user: 'Ana Rodríguez'
                }
            ];

            setStats({
                totalProducts: products.length,
                totalCategories: categories.length,
                totalSubcategories: subcategories.length,
                totalUsers: users.length,
                activeProducts,
                lowStockProducts,
                recentActivity
            });

        } catch (error) {
            Alert.alert('Error', 'No se pudieron cargar las estadísticas');
            console.error('Error fetching dashboard stats:', error);
        } finally {
            setLoading(false);
        }
    };

    const generateReport = async (type: 'inventory' | 'sales' | 'users' | 'activity') => {
        Alert.alert(
            'Generar Reporte',
            `¿Deseas generar el reporte de ${type === 'inventory' ? 'inventario' : 
                type === 'sales' ? 'ventas' : 
                type === 'users' ? 'usuarios' : 'actividad'}?`,
            [
                { text: 'Cancelar', style: 'cancel' },
                { 
                    text: 'Generar', 
                    onPress: () => {
                        // Simulate report generation
                        Alert.alert('Éxito', 'Reporte generado correctamente. Se ha enviado a tu correo electrónico.');
                    }
                }
            ]
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
            
            {/* Shader Background */}
            <ShaderBackground />
            
            <SafeAreaView style={styles.safeArea}>
                {/* Modern Header */}
                <ModernHeader
                    onBack={onBack}
                    userRole={userRole}
                />
                
                {/* Reports Content */}
                <ScrollView 
                    style={styles.reportsContent}
                    contentContainerStyle={styles.reportsContentContainer}
                    showsVerticalScrollIndicator={false}
                >
                    {loading ? (
                        <ModernCard variant="glass" style={styles.loadingCard}>
                            <Text style={styles.loadingText}>Cargando estadísticas...</Text>
                        </ModernCard>
                    ) : (
                        <>
                            {/* Stats Grid */}
                            <View style={styles.statsGrid}>
                                <ModernStatsCard
                                    title="Productos"
                                    value={stats.totalProducts}
                                    subtitle={`${stats.activeProducts} activos`}
                                    icon="cube"
                                    gradient={{ from: '#1b62fc', to: '#6366f1' }}
                                    trend={{ value: '+12%', isPositive: true }}
                                />
                                
                                <ModernStatsCard
                                    title="Categorías"
                                    value={stats.totalCategories}
                                    subtitle="Sistema organizativo"
                                    icon="folder"
                                    gradient={{ from: '#10b981', to: '#059669' }}
                                    trend={{ value: '+5%', isPositive: true }}
                                />
                                
                                <ModernStatsCard
                                    title="Subcategorías"
                                    value={stats.totalSubcategories}
                                    subtitle="Clasificación detallada"
                                    icon="folder-open"
                                    gradient={{ from: '#f59e0b', to: '#d97706' }}
                                    trend={{ value: '+8%', isPositive: true }}
                                />
                                
                                {userRole === 'admin' && (
                                    <ModernStatsCard
                                        title="Usuarios"
                                        value={stats.totalUsers}
                                        subtitle="Equipo activo"
                                        icon="people"
                                        gradient={{ from: '#8b5cf6', to: '#7c3aed' }}
                                        trend={{ value: '+3%', isPositive: true }}
                                    />
                                )}
                                
                                <ModernStatsCard
                                    title="Stock Bajo"
                                    value={stats.lowStockProducts}
                                    subtitle="Requieren restock"
                                    icon="warning"
                                    gradient={{ from: '#ef4444', to: '#dc2626' }}
                                    trend={{ value: '-15%', isPositive: true }}
                                />
                                
                                <ModernStatsCard
                                    title="Productos Activos"
                                    value={`${((stats.activeProducts / stats.totalProducts) * 100 || 0).toFixed(1)}%`}
                                    subtitle="Del total disponible"
                                    icon="checkmark-circle"
                                    gradient={{ from: '#06b6d4', to: '#0891b2' }}
                                    trend={{ value: '+7%', isPositive: true }}
                                />
                            </View>
                            
                            {/* Charts Section */}
                            <View style={styles.chartsSection}>
                                <ModernChartCard
                                    title="Distribución de Inventario"
                                    subtitle="Por categorías principales"
                                >
                                    <View style={styles.chartPlaceholder}>
                                        <Ionicons name="bar-chart" size={48} color="rgba(255, 255, 255, 0.3)" />
                                        <Text style={styles.chartPlaceholderText}>
                                            Gráfico de distribución de productos por categoría
                                        </Text>
                                        <Text style={styles.chartPlaceholderSubtext}>
                                            Visualización interactiva disponible en la versión web
                                        </Text>
                                    </View>
                                </ModernChartCard>
                                
                                <ModernChartCard
                                    title="Tendencia de Stock"
                                    subtitle="Últimos 30 días"
                                >
                                    <View style={styles.chartPlaceholder}>
                                        <Ionicons name="trending-up" size={48} color="rgba(255, 255, 255, 0.3)" />
                                        <Text style={styles.chartPlaceholderText}>
                                            Evolución del nivel de inventario
                                        </Text>
                                        <Text style={styles.chartPlaceholderSubtext}>
                                            Análisis temporal de cambios en el stock
                                        </Text>
                                    </View>
                                </ModernChartCard>
                            </View>
                            
                            {/* Recent Activity */}
                            <ModernCard variant="glass" style={styles.activityCard}>
                                <View style={styles.activityHeader}>
                                    <Text style={styles.activityTitle}>
                                        Actividad <Text style={styles.activityTitleHighlight}>Reciente</Text>
                                    </Text>
                                    <Text style={styles.activitySubtitle}>
                                        Últimas acciones en el sistema
                                    </Text>
                                </View>
                                
                                <View style={styles.activityList}>
                                    {stats.recentActivity.map((activity, index) => (
                                        <ModernActivityItem key={index} activity={activity} />
                                    ))}
                                </View>
                            </ModernCard>
                            
                            {/* Report Actions */}
                            <View style={styles.reportActionsSection}>
                                <Text style={styles.reportActionsTitle}>
                                    Generar <Text style={styles.reportActionsTitleHighlight}>Reportes</Text>
                                </Text>
                                
                                <View style={styles.reportActionsGrid}>
                                    <ModernButton
                                        variant="outline"
                                        size="lg"
                                        onPress={() => generateReport('inventory')}
                                        style={styles.reportActionButton}
                                    >
                                        <View style={styles.reportActionContent}>
                                            <Ionicons name="cube-outline" size={24} color="#1b62fc" />
                                            <Text style={styles.reportActionText}>Reporte de Inventario</Text>
                                            <Text style={styles.reportActionSubtext}>Stock y productos</Text>
                                        </View>
                                    </ModernButton>
                                    
                                    <ModernButton
                                        variant="outline"
                                        size="lg"
                                        onPress={() => generateReport('sales')}
                                        style={styles.reportActionButton}
                                    >
                                        <View style={styles.reportActionContent}>
                                            <Ionicons name="trending-up" size={24} color="#10b981" />
                                            <Text style={styles.reportActionText}>Reporte de Ventas</Text>
                                            <Text style={styles.reportActionSubtext}>Análisis comercial</Text>
                                        </View>
                                    </ModernButton>
                                    
                                    {userRole === 'admin' && (
                                        <ModernButton
                                            variant="outline"
                                            size="lg"
                                            onPress={() => generateReport('users')}
                                            style={styles.reportActionButton}
                                        >
                                            <View style={styles.reportActionContent}>
                                                <Ionicons name="people-outline" size={24} color="#8b5cf6" />
                                                <Text style={styles.reportActionText}>Reporte de Usuarios</Text>
                                                <Text style={styles.reportActionSubtext}>Actividad del equipo</Text>
                                            </View>
                                        </ModernButton>
                                    )}
                                    
                                    <ModernButton
                                        variant="outline"
                                        size="lg"
                                        onPress={() => generateReport('activity')}
                                        style={styles.reportActionButton}
                                    >
                                        <View style={styles.reportActionContent}>
                                            <Ionicons name="time-outline" size={24} color="#f59e0b" />
                                            <Text style={styles.reportActionText}>Registro de Actividad</Text>
                                            <Text style={styles.reportActionSubtext}>Log de sistema</Text>
                                        </View>
                                    </ModernButton>
                                </View>
                            </View>
                        </>
                    )}
                </ScrollView>
            </SafeAreaView>
        </View>
    );
};

// Main Component with Theme Provider
const ModernReportsModule: React.FC<ModernReportsModuleProps> = (props) => {
    return (
        <SafeAreaProvider>
            <ThemeProvider>
                <ModernReportsModuleContent {...props} />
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
    
    // Modern Header Styles
    modernHeader: {
        backgroundColor: 'rgba(0, 0, 0, 0.2)',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
        paddingVertical: 20,
        paddingHorizontal: 24,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    headerTitleContainer: {},
    headerTitle: {
        fontSize: 28,
        fontWeight: '700',
        color: 'white',
        fontFamily: 'Figtree',
    },
    headerTitleHighlight: {
        color: '#1b62fc',
        fontFamily: 'InstrumentSerif',
        fontStyle: 'italic',
    },
    headerSubtitle: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.6)',
        marginTop: 4,
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    themeToggle: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    refreshButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: 'rgba(27, 98, 252, 0.2)',
        borderWidth: 1,
        borderColor: 'rgba(27, 98, 252, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    
    // Reports Content
    reportsContent: {
        flex: 1,
    },
    reportsContentContainer: {
        padding: 24,
        gap: 24,
    },
    
    // Stats Grid
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 16,
    },
    statsCard: {
        width: (width - 72) / 2, // 24px padding on each side + 16px gap / 2 columns
        padding: 20,
    },
    statsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    statsIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
    },
    trendContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: 6,
    },
    trendText: {
        fontSize: 12,
        fontWeight: '600',
        fontFamily: 'Figtree',
    },
    statsValue: {
        fontSize: 32,
        fontWeight: '800',
        color: 'white',
        marginBottom: 4,
        fontFamily: 'Figtree',
    },
    statsTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: 'white',
        marginBottom: 4,
        fontFamily: 'Figtree',
    },
    statsSubtitle: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Figtree',
    },
    
    // Charts Section
    chartsSection: {
        gap: 16,
    },
    chartCard: {
        padding: 24,
    },
    chartHeader: {
        marginBottom: 20,
    },
    chartTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: 'white',
        marginBottom: 4,
        fontFamily: 'Figtree',
    },
    chartSubtitle: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Figtree',
    },
    chartContent: {
        minHeight: 200,
    },
    chartPlaceholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 12,
    },
    chartPlaceholderText: {
        fontSize: 16,
        fontWeight: '600',
        color: 'rgba(255, 255, 255, 0.7)',
        textAlign: 'center',
        fontFamily: 'Figtree',
    },
    chartPlaceholderSubtext: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.5)',
        textAlign: 'center',
        fontFamily: 'Figtree',
    },
    
    // Activity Section
    activityCard: {
        padding: 24,
    },
    activityHeader: {
        marginBottom: 20,
    },
    activityTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: 'white',
        marginBottom: 4,
        fontFamily: 'Figtree',
    },
    activityTitleHighlight: {
        color: '#1b62fc',
        fontFamily: 'InstrumentSerif',
        fontStyle: 'italic',
    },
    activitySubtitle: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Figtree',
    },
    activityList: {
        gap: 16,
    },
    activityItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 12,
    },
    activityIcon: {
        width: 32,
        height: 32,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 2,
    },
    activityContent: {
        flex: 1,
    },
    activityDescription: {
        fontSize: 14,
        color: 'white',
        fontWeight: '500',
        marginBottom: 4,
        fontFamily: 'Figtree',
    },
    activityMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    activityTimestamp: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.5)',
        fontFamily: 'Figtree',
    },
    activityUser: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Figtree',
    },
    
    // Report Actions
    reportActionsSection: {
        marginTop: 8,
    },
    reportActionsTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: 'white',
        marginBottom: 16,
        fontFamily: 'Figtree',
    },
    reportActionsTitleHighlight: {
        color: '#1b62fc',
        fontFamily: 'InstrumentSerif',
        fontStyle: 'italic',
    },
    reportActionsGrid: {
        gap: 12,
    },
    reportActionButton: {
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.1)',
        paddingVertical: 20,
        paddingHorizontal: 24,
    },
    reportActionContent: {
        alignItems: 'center',
        gap: 8,
    },
    reportActionText: {
        fontSize: 16,
        fontWeight: '600',
        color: 'white',
        fontFamily: 'Figtree',
    },
    reportActionSubtext: {
        fontSize: 12,
        color: 'rgba(255, 255, 255, 0.6)',
        fontFamily: 'Figtree',
    },
    
    // Loading State
    loadingCard: {
        padding: 40,
        alignItems: 'center',
    },
    loadingText: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: 16,
        fontFamily: 'Figtree',
    },
});

export default ModernReportsModule;
