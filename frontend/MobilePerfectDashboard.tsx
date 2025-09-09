import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Dimensions,
    StatusBar,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import ShaderBackground from './components/ShaderBackground';

// Import modules
import ModernCategoriesModule from './ModernCategoriesModule';
import ProductsModuleSimple from './ProductsModuleSimple';
import UsersModule from './UsersModule';
import SubcategoriesModule from './SubcategoriesModule';
import ReportsModule from './ReportsModule';
import SettingsModule from './SettingsModule';

import { useAuth } from './SimpleAuthContext';

const { width } = Dimensions.get('window');
const isTablet = width >= 768;

const MobilePerfectDashboard: React.FC = () => {
    const { user, logout } = useAuth();
    const { colors, isDark, toggleTheme } = useTheme();
    const [activeModule, setActiveModule] = useState('dashboard');
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const theme = {
        background: isDark ? '#0f0f23' : '#f8fafc',
        surface: isDark ? '#1e1e3f80' : '#ffffff80',
        primary: '#3b82f6',
        text: isDark ? '#ffffff' : '#1e293b',
        textSecondary: isDark ? '#94a3b8' : '#64748b',
        border: isDark ? '#374151' : '#e2e8f0',
    };

    const modules = [
        { id: 'categories', title: 'Categorías', icon: 'folder-open-outline', component: ModernCategoriesModule },
        { id: 'subcategories', title: 'Subcategorías', icon: 'folder-outline', component: SubcategoriesModule },
        { id: 'products', title: 'Productos', icon: 'cube-outline', component: ProductsModuleSimple },
        { id: 'users', title: 'Usuarios', icon: 'people-outline', component: UsersModule },
        { id: 'reports', title: 'Reportes', icon: 'bar-chart-outline', component: ReportsModule },
        { id: 'settings', title: 'Configuración', icon: 'settings-outline', component: SettingsModule },
    ];

    const ActiveComponent = modules.find(m => m.id === activeModule)?.component || DashboardOverview;

    const renderActiveModule = () => {
        try {
            if (activeModule === 'dashboard') {
                return <DashboardOverview theme={theme} />;
            }
            
            if (activeModule === 'products') {
                console.log('Renderizando ProductsModuleSimple...');
                return (
                    <ProductsModuleSimple
                        userRole="admin"
                        onBack={() => setActiveModule('dashboard')}
                        theme={theme}
                        isDark={isDark}
                        responsiveStyles={{
                            containerPadding: 20,
                            cardPadding: 16,
                            iconSize: 24,
                            headerHeight: 60,
                            titleSize: 18,
                        }}
                        fonts={{
                            regular: 'System',
                            medium: 'System',
                            bold: 'System',
                            title: 'System',
                        }}
                    />
                );
            }

            return (
                <ActiveComponent
                    userRole="admin"
                    onBack={() => setActiveModule('dashboard')}
                    theme={theme}
                    isDark={isDark}
                    responsiveStyles={{
                        containerPadding: 20,
                        cardPadding: 16,
                        iconSize: 24,
                        headerHeight: 60,
                        titleSize: 18,
                    }}
                    fonts={{
                        regular: 'System',
                        medium: 'System',
                        bold: 'System',
                        title: 'System',
                    }}
                />
            );
        } catch (error) {
            console.error('Error renderizando módulo:', error);
            return (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
                    <Text style={{ color: theme.text, fontSize: 18, marginBottom: 10 }}>
                        Error cargando módulo
                    </Text>
                    <Text style={{ color: theme.textSecondary, fontSize: 14, textAlign: 'center' }}>
                        Módulo: {activeModule}
                    </Text>
                    <TouchableOpacity 
                        onPress={() => setActiveModule('dashboard')}
                        style={{ marginTop: 20, padding: 10, backgroundColor: theme.primary, borderRadius: 8 }}
                    >
                        <Text style={{ color: '#fff' }}>Volver al Dashboard</Text>
                    </TouchableOpacity>
                </View>
            );
        }
    };

    return (
        <View style={{ flex: 1 }}>
            <ShaderBackground />
            <SafeAreaProvider>
                <SafeAreaView style={styles.container}>
                    <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
                    
                    {/* Header */}
                    <View style={[styles.header, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
                        <TouchableOpacity onPress={() => setSidebarOpen(true)}>
                            <Ionicons name="menu" size={24} color={theme.text} />
                        </TouchableOpacity>
                        
                        <Text style={[styles.headerTitle, { color: theme.text }]}>
                            Dashboard Administrador
                        </Text>

                        <TouchableOpacity onPress={toggleTheme}>
                            <Ionicons name={isDark ? 'sunny-outline' : 'moon-outline'} size={24} color={theme.text} />
                        </TouchableOpacity>
                    </View>

                    {/* Main Content */}
                    <View style={styles.content}>
                        {renderActiveModule()}
                    </View>

                    {/* Sidebar Modal */}
                    {sidebarOpen && (
                        <View style={styles.sidebarOverlay}>
                            <TouchableOpacity 
                                style={styles.backdrop} 
                                onPress={() => setSidebarOpen(false)} 
                            />
                            <View style={[styles.sidebar, { backgroundColor: theme.surface }]}>
                                <View style={[styles.sidebarHeader, { borderBottomColor: theme.border }]}>
                                    <Text style={[styles.userText, { color: theme.text }]}>
                                        👤 {user?.name || 'Administrador'}
                                    </Text>
                                    <TouchableOpacity onPress={() => setSidebarOpen(false)}>
                                        <Ionicons name="close" size={24} color={theme.text} />
                                    </TouchableOpacity>
                                </View>

                                <ScrollView style={styles.menu}>
                                    <TouchableOpacity
                                        style={[styles.menuItem, activeModule === 'dashboard' && { backgroundColor: theme.primary + '20' }]}
                                        onPress={() => { setActiveModule('dashboard'); setSidebarOpen(false); }}
                                    >
                                        <Ionicons name="home-outline" size={20} color={theme.primary} />
                                        <Text style={[styles.menuText, { color: theme.text }]}>Inicio</Text>
                                    </TouchableOpacity>

                                    {modules.map((module) => (
                                        <TouchableOpacity
                                            key={module.id}
                                            style={[styles.menuItem, activeModule === module.id && { backgroundColor: theme.primary + '20' }]}
                                            onPress={() => { setActiveModule(module.id); setSidebarOpen(false); }}
                                        >
                                            <Ionicons name={module.icon as any} size={20} color={theme.primary} />
                                            <Text style={[styles.menuText, { color: theme.text }]}>{module.title}</Text>
                                        </TouchableOpacity>
                                    ))}
                                    
                                    <TouchableOpacity
                                        style={styles.logoutButton}
                                        onPress={() => { setSidebarOpen(false); logout(); }}
                                    >
                                        <Ionicons name="log-out-outline" size={20} color="#ef4444" />
                                        <Text style={[styles.menuText, { color: '#ef4444' }]}>Cerrar Sesión</Text>
                                    </TouchableOpacity>
                                </ScrollView>
                            </View>
                        </View>
                    )}
                </SafeAreaView>
            </SafeAreaProvider>
        </View>
    );
};

const DashboardOverview: React.FC<{ theme: any }> = ({ theme }) => {
    return (
        <ScrollView style={{ flex: 1, padding: 20 }}>
            <View style={[styles.welcomeCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Text style={[styles.welcomeTitle, { color: theme.text }]}>
                    ¡Bienvenido Administrador! 🎉
                </Text>
                <Text style={[styles.welcomeText, { color: theme.textSecondary }]}>
                    Sistema de gestión integrado funcionando correctamente.
                    El fondo animado está restaurado y todo funciona perfectamente.
                </Text>
            </View>
            
            <View style={styles.statsGrid}>
                {[
                    { title: 'Productos', value: '1,248', icon: 'cube-outline', color: '#f59e0b' },
                    { title: 'Categorías', value: '24', icon: 'folder-outline', color: '#10b981' },
                    { title: 'Usuarios', value: '8', icon: 'people-outline', color: '#ef4444' },
                    { title: 'Reportes', value: '156', icon: 'bar-chart-outline', color: '#06b6d4' },
                ].map((stat, index) => (
                    <View key={index} style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                        <Ionicons name={stat.icon as any} size={32} color={stat.color} />
                        <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
                        <Text style={[styles.statTitle, { color: theme.textSecondary }]}>{stat.title}</Text>
                    </View>
                ))}
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: 'transparent' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
        borderBottomWidth: 1,
    },
    headerTitle: { fontSize: 18, fontWeight: '600' },
    content: { flex: 1 },
    sidebarOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1000,
    },
    backdrop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    sidebar: {
        position: 'absolute',
        top: 0,
        left: 0,
        bottom: 0,
        width: isTablet ? 350 : 280,
    },
    sidebarHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
        borderBottomWidth: 1,
    },
    userText: { fontSize: 16, fontWeight: '600' },
    menu: { flex: 1, padding: 10 },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        borderRadius: 10,
        marginBottom: 5,
    },
    menuText: { marginLeft: 15, fontSize: 14, fontWeight: '500' },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        borderRadius: 10,
        marginTop: 20,
        backgroundColor: '#ef444410',
    },
    welcomeCard: {
        padding: 20,
        borderRadius: 12,
        marginBottom: 20,
        borderWidth: 1,
    },
    welcomeTitle: { fontSize: 24, fontWeight: '700', marginBottom: 10 },
    welcomeText: { fontSize: 16, lineHeight: 24 },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 15,
    },
    statCard: {
        flex: 1,
        minWidth: '45%',
        padding: 20,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 1,
    },
    statValue: { fontSize: 24, fontWeight: '700', marginVertical: 5 },
    statTitle: { fontSize: 12 },
});

const MobilePerfectDashboardWrapper: React.FC = () => {
    return (
        <ThemeProvider>
            <MobilePerfectDashboard />
        </ThemeProvider>
    );
};

export default MobilePerfectDashboardWrapper;