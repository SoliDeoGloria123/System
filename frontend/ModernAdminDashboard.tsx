import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import ShaderBackground from './components/ShaderBackground';
import ModernSidebar from './components/ModernSidebar';
import ModernCard from './components/ModernCard';
import ModernBadge from './components/ModernBadge';
import ModernButton from './components/ModernButton';
import { Ionicons } from '@expo/vector-icons';
import { typography, spacing } from './styles/themes';

// Import existing modules
import CategoriesModule from './CategoriesModule';
import SubcategoriesModule from './SubcategoriesModule';
import ProductsModule from './ProductsModule';
import UsersModule from './UsersModule';
import ReportsModule from './ReportsModule';
import SettingsModule from './SettingsModule';

const { width } = Dimensions.get('window');

interface ModernAdminDashboardProps {
  userData: any;
  onLogout: () => void;
  onNavigate?: (module: string) => void;
  currentModule?: string;
  onBack?: () => void;
}

const DashboardContent: React.FC<ModernAdminDashboardProps> = ({
  userData,
  onLogout,
  currentModule,
  onBack,
}) => {
  const { colors, toggleTheme } = useTheme();
  const [activeSection, setActiveSection] = useState(currentModule || 'dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Dashboard modules configuration
  const dashboardModules = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      icon: 'grid' as keyof typeof Ionicons.glyphMap,
      color: colors.primary,
      description: 'Vista general'
    },
    {
      id: 'users',
      title: 'Usuarios',
      icon: 'people' as keyof typeof Ionicons.glyphMap,
      color: '#4CAF50',
      description: 'Gestión de usuarios'
    },
    {
      id: 'categories',
      title: 'Categorías',
      icon: 'folder' as keyof typeof Ionicons.glyphMap,
      color: '#2196F3',
      description: 'Administrar categorías'
    },
    {
      id: 'subcategories',
      title: 'Subcategorías',
      icon: 'folder-open' as keyof typeof Ionicons.glyphMap,
      color: '#FF9800',
      description: 'Administrar subcategorías'
    },
    {
      id: 'products',
      title: 'Productos',
      icon: 'cube' as keyof typeof Ionicons.glyphMap,
      color: '#9C27B0',
      description: 'Gestión de productos'
    },
    {
      id: 'reports',
      title: 'Reportes',
      icon: 'bar-chart' as keyof typeof Ionicons.glyphMap,
      color: '#607D8B',
      description: 'Estadísticas y reportes'
    },
    {
      id: 'settings',
      title: 'Configuración',
      icon: 'settings' as keyof typeof Ionicons.glyphMap,
      color: '#795548',
      description: 'Ajustes del sistema'
    },
  ];

  const handleSectionChange = (sectionId: string) => {
    setActiveSection(sectionId);
  };

  const handleBackToMain = () => {
    setActiveSection('dashboard');
    if (onBack) onBack();
  };

  // Render specific module content
  const renderModuleContent = () => {
    switch (activeSection) {
      case 'users':
        return <UsersModule userRole="admin" onBack={handleBackToMain} />;
      case 'categories':
        return <CategoriesModule userRole="admin" onBack={handleBackToMain} />;
      case 'subcategories':
        return <SubcategoriesModule userRole="admin" onBack={handleBackToMain} />;
      case 'products':
        return <ProductsModule userRole="admin" onBack={handleBackToMain} />;
      case 'reports':
        return <ReportsModule userRole="admin" onBack={handleBackToMain} />;
      case 'settings':
        return <SettingsModule userRole="admin" onBack={handleBackToMain} />;
      default:
        return renderDashboardHome();
    }
  };

  // Dashboard Statistics (mock data - replace with real API calls)
  const dashboardStats = [
    {
      title: 'Total de Usuarios',
      value: '24',
      change: '+12%',
      trend: 'up',
      icon: 'people',
      color: '#4CAF50',
    },
    {
      title: 'Productos Activos',
      value: '156',
      change: '+5%',
      trend: 'up',
      icon: 'cube',
      color: '#2196F3',
    },
    {
      title: 'Categorías',
      value: '12',
      change: '+2',
      trend: 'up',
      icon: 'folder',
      color: '#FF9800',
    },
    {
      title: 'Stock Bajo',
      value: '8',
      change: '-3',
      trend: 'down',
      icon: 'warning',
      color: '#f44336',
    },
  ];

  const recentActivity = [
    {
      action: 'Nuevo producto creado',
      item: 'Laptop Dell Inspiron',
      time: '5 min',
      type: 'create',
    },
    {
      action: 'Usuario registrado',
      item: 'María González',
      time: '15 min',
      type: 'user',
    },
    {
      action: 'Stock actualizado',
      item: 'Mouse Logitech',
      time: '30 min',
      type: 'update',
    },
    {
      action: 'Categoría eliminada',
      item: 'Accesorios Obsoletos',
      time: '1h',
      type: 'delete',
    },
  ];

  const renderDashboardHome = () => (
    <ScrollView style={styles.mainContent} showsVerticalScrollIndicator={false}>
      {/* Welcome Header */}
      <View style={styles.welcomeSection}>
        <Text style={[styles.welcomeTitle, { color: colors.foreground }]}>
          ¡Bienvenido de vuelta,{' '}
          <Text style={[styles.welcomeHighlight, { color: colors.primary }]}>
            {userData?.firstName || 'Administrador'}
          </Text>
          !
        </Text>
        <Text style={[styles.welcomeSubtitle, { color: colors.mutedForeground }]}>
          Aquí tienes un resumen de la actividad de tu sistema
        </Text>
      </View>

      {/* Statistics Cards */}
      <View style={styles.statsGrid}>
        {dashboardStats.map((stat, index) => (
          <ModernCard key={index} variant="glass" style={styles.statCard}>
            <View style={styles.statHeader}>
              <View style={[styles.statIcon, { backgroundColor: `${stat.color}20` }]}>
                <Ionicons name={stat.icon as any} size={24} color={stat.color} />
              </View>
              <ModernBadge 
                variant={stat.trend === 'up' ? 'success' : 'error'}
                size="sm"
              >
                {stat.change}
              </ModernBadge>
            </View>
            <Text style={[styles.statValue, { color: colors.foreground }]}>
              {stat.value}
            </Text>
            <Text style={[styles.statTitle, { color: colors.mutedForeground }]}>
              {stat.title}
            </Text>
          </ModernCard>
        ))}
      </View>

      {/* Quick Actions */}
      <ModernCard variant="default" style={styles.quickActionsCard}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Acciones <Text style={[styles.highlightText, { color: colors.primary }]}>Rápidas</Text>
        </Text>
        <View style={styles.quickActionsGrid}>
          {dashboardModules.slice(1, 5).map((module) => (
            <ModernButton
              key={module.id}
              variant="outline"
              size="sm"
              style={StyleSheet.flatten([styles.quickActionButton, { borderColor: module.color }])}
              onPress={() => handleSectionChange(module.id)}
            >
              <View style={styles.quickActionContent}>
                <Ionicons name={module.icon} size={20} color={module.color} />
                <Text style={[styles.quickActionText, { color: module.color }]}>
                  {module.title}
                </Text>
              </View>
            </ModernButton>
          ))}
        </View>
      </ModernCard>

      {/* Recent Activity */}
      <ModernCard variant="default" style={styles.activityCard}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Actividad <Text style={[styles.highlightText, { color: colors.primary }]}>Reciente</Text>
        </Text>
        <View style={styles.activityList}>
          {recentActivity.map((activity, index) => (
            <View key={index} style={[styles.activityItem, index < recentActivity.length - 1 && styles.activityItemBorder]}>
              <View style={[styles.activityIcon, { backgroundColor: getActivityColor(activity.type) }]}>
                <Ionicons 
                  name={getActivityIcon(activity.type)} 
                  size={16} 
                  color="white" 
                />
              </View>
              <View style={styles.activityContent}>
                <Text style={[styles.activityAction, { color: colors.foreground }]}>
                  {activity.action}
                </Text>
                <Text style={[styles.activityItem, { color: colors.mutedForeground }]}>
                  {activity.item}
                </Text>
              </View>
              <Text style={[styles.activityTime, { color: colors.mutedForeground }]}>
                {activity.time}
              </Text>
            </View>
          ))}
        </View>
      </ModernCard>

      {/* System Status */}
      <ModernCard variant="glass" style={styles.statusCard}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Estado del <Text style={[styles.highlightText, { color: colors.primary }]}>Sistema</Text>
        </Text>
        <View style={styles.statusList}>
          <StatusItem 
            label="Frontend" 
            status="operational" 
            description="React Native - Puerto 8081"
          />
          <StatusItem 
            label="Backend" 
            status="operational" 
            description="Node.js - Puerto 5000"
          />
          <StatusItem 
            label="Base de Datos" 
            status="operational" 
            description="MongoDB - Conectado"
          />
          <StatusItem 
            label="Autenticación" 
            status="operational" 
            description="JWT - Funcionando"
          />
        </View>
      </ModernCard>
    </ScrollView>
  );

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'create': return '#4CAF50';
      case 'user': return '#2196F3';
      case 'update': return '#FF9800';
      case 'delete': return '#f44336';
      default: return colors.primary;
    }
  };

  const getActivityIcon = (type: string): keyof typeof Ionicons.glyphMap => {
    switch (type) {
      case 'create': return 'add-circle';
      case 'user': return 'person-add';
      case 'update': return 'refresh-circle';
      case 'delete': return 'trash';
      default: return 'information-circle';
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      {/* Animated Background */}
      <ShaderBackground />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.layout}>
          {/* Sidebar */}
          <ModernSidebar
            items={dashboardModules}
            activeItem={activeSection}
            onItemPress={handleSectionChange}
            userRole="admin"
            userName={`${userData?.firstName || ''} ${userData?.lastName || ''}`.trim() || 'Admin'}
            onLogout={onLogout}
            onToggleTheme={toggleTheme}
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          />

          {/* Main Content */}
          <View style={styles.mainArea}>
            {activeSection === 'dashboard' ? renderDashboardHome() : renderModuleContent()}
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
};

// Status Item Component
const StatusItem: React.FC<{
  label: string;
  status: 'operational' | 'degraded' | 'down';
  description: string;
}> = ({ label, status, description }) => {
  const { colors } = useTheme();
  
  const getStatusColor = () => {
    switch (status) {
      case 'operational': return '#4CAF50';
      case 'degraded': return '#FF9800';
      case 'down': return '#f44336';
      default: return colors.mutedForeground;
    }
  };

  const getStatusIcon = (): keyof typeof Ionicons.glyphMap => {
    switch (status) {
      case 'operational': return 'checkmark-circle';
      case 'degraded': return 'warning';
      case 'down': return 'close-circle';
      default: return 'help-circle';
    }
  };

  return (
    <View style={styles.statusItem}>
      <Ionicons name={getStatusIcon()} size={20} color={getStatusColor()} />
      <View style={styles.statusContent}>
        <Text style={[styles.statusLabel, { color: colors.foreground }]}>{label}</Text>
        <Text style={[styles.statusDescription, { color: colors.mutedForeground }]}>
          {description}
        </Text>
      </View>
      <ModernBadge 
        variant={status === 'operational' ? 'success' : status === 'degraded' ? 'warning' : 'error'}
        size="sm"
      >
        {status === 'operational' ? 'OK' : status === 'degraded' ? 'WARN' : 'ERROR'}
      </ModernBadge>
    </View>
  );
};

// Main Component with Theme Provider
const ModernAdminDashboard: React.FC<ModernAdminDashboardProps> = (props) => {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <DashboardContent {...props} />
      </ThemeProvider>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  layout: {
    flex: 1,
    flexDirection: 'row',
  },
  mainArea: {
    flex: 1,
    marginLeft: -1, // Overlap sidebar slightly
  },
  mainContent: {
    flex: 1,
    padding: spacing.lg,
  },
  welcomeSection: {
    marginBottom: spacing.xl,
  },
  welcomeTitle: {
    fontSize: typography.sizes['4xl'],
    fontWeight: '700',
    marginBottom: spacing.sm,
    lineHeight: typography.sizes['4xl'] * 1.2,
  },
  welcomeHighlight: {
    fontWeight: '700',
  },
  welcomeSubtitle: {
    fontSize: typography.sizes.lg,
    lineHeight: typography.sizes.lg * 1.4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -spacing.sm,
    marginBottom: spacing.xl,
  },
  statCard: {
    width: (width - spacing.lg * 2 - spacing.sm * 4) / 2,
    marginHorizontal: spacing.sm,
    marginBottom: spacing.md,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statValue: {
    fontSize: typography.sizes['3xl'],
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  statTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: '500',
  },
  quickActionsCard: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.sizes['2xl'],
    fontWeight: '700',
    marginBottom: spacing.lg,
  },
  highlightText: {
    fontWeight: '700',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -spacing.xs,
  },
  quickActionButton: {
    width: (width - spacing.lg * 2 - spacing.xs * 4) / 2,
    marginHorizontal: spacing.xs,
    marginBottom: spacing.sm,
  },
  quickActionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickActionText: {
    marginLeft: spacing.sm,
    fontSize: typography.sizes.sm,
    fontWeight: '600',
  },
  activityCard: {
    marginBottom: spacing.xl,
  },
  activityList: {},
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  activityItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  activityContent: {
    flex: 1,
  },
  activityAction: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    marginBottom: 2,
  },
  activityTime: {
    fontSize: typography.sizes.sm,
  },
  statusCard: {
    marginBottom: spacing.xl,
  },
  statusList: {},
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  statusContent: {
    flex: 1,
    marginLeft: spacing.md,
  },
  statusLabel: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    marginBottom: 2,
  },
  statusDescription: {
    fontSize: typography.sizes.sm,
  },
});

export default ModernAdminDashboard;
