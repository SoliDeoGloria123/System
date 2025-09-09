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
import ReportsModule from './ReportsModule';

const { width } = Dimensions.get('window');

interface ModernCoordinatorDashboardProps {
  userData: any;
  onLogout: () => void;
  onNavigate?: (module: string) => void;
  currentModule?: string;
  onBack?: () => void;
}

const DashboardContent: React.FC<ModernCoordinatorDashboardProps> = ({
  userData,
  onLogout,
  currentModule,
  onBack,
}) => {
  const { colors, toggleTheme } = useTheme();
  const [activeSection, setActiveSection] = useState(currentModule || 'dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Dashboard modules configuration for coordinator (limited)
  const dashboardModules = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      icon: 'grid' as keyof typeof Ionicons.glyphMap,
      color: colors.primary,
      description: 'Vista general'
    },
    {
      id: 'categories',
      title: 'Categorías',
      icon: 'folder' as keyof typeof Ionicons.glyphMap,
      color: '#2196F3',
      description: 'Ver y editar categorías'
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
      description: 'Ver y editar productos'
    },
    {
      id: 'reports',
      title: 'Reportes',
      icon: 'bar-chart' as keyof typeof Ionicons.glyphMap,
      color: '#607D8B',
      description: 'Reportes básicos'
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
      case 'categories':
        return <CategoriesModule userRole="coordinator" onBack={handleBackToMain} />;
      case 'subcategories':
        return <SubcategoriesModule userRole="coordinator" onBack={handleBackToMain} />;
      case 'products':
        return <ProductsModule userRole="coordinator" onBack={handleBackToMain} />;
      case 'reports':
        return <ReportsModule userRole="coordinator" onBack={handleBackToMain} />;
      default:
        return renderDashboardHome();
    }
  };

  // Dashboard Statistics (coordinator has limited view)
  const dashboardStats = [
    {
      title: 'Productos Gestionados',
      value: '89',
      change: '+3%',
      trend: 'up',
      icon: 'cube',
      color: '#2196F3',
    },
    {
      title: 'Categorías Activas',
      value: '12',
      change: '+1',
      trend: 'up',
      icon: 'folder',
      color: '#FF9800',
    },
    {
      title: 'Subcategorías',
      value: '28',
      change: '+2',
      trend: 'up',
      icon: 'folder-open',
      color: '#9C27B0',
    },
    {
      title: 'Stock Monitoreado',
      value: '156',
      change: '+8',
      trend: 'up',
      icon: 'eye',
      color: '#4CAF50',
    },
  ];

  const recentActivity = [
    {
      action: 'Producto actualizado',
      item: 'Mouse Inalámbrico',
      time: '10 min',
      type: 'update',
    },
    {
      action: 'Stock actualizado',
      item: 'Teclado Mecánico',
      time: '25 min',
      type: 'update',
    },
    {
      action: 'Categoría editada',
      item: 'Accesorios',
      time: '1h',
      type: 'edit',
    },
    {
      action: 'Nuevo producto',
      item: 'Webcam HD',
      time: '2h',
      type: 'create',
    },
  ];

  const renderDashboardHome = () => (
    <ScrollView style={styles.mainContent} showsVerticalScrollIndicator={false}>
      {/* Welcome Header */}
      <View style={styles.welcomeSection}>
        <Text style={[styles.welcomeTitle, { color: colors.foreground }]}>
          ¡Bienvenido{' '}
          <Text style={[styles.welcomeHighlight, { color: colors.primary }]}>
            Coordinador
          </Text>
          !
        </Text>
        <Text style={[styles.welcomeSubtitle, { color: colors.mutedForeground }]}>
          {userData?.firstName || 'Coordinador'}, aquí tienes el resumen de tus actividades
        </Text>
      </View>

      {/* Permissions Notice */}
      <ModernCard variant="glass" style={styles.permissionsCard}>
        <View style={styles.permissionsHeader}>
          <Ionicons name="shield-checkmark" size={24} color={colors.primary} />
          <Text style={[styles.permissionsTitle, { color: colors.foreground }]}>
            Tus <Text style={[styles.highlightText, { color: colors.primary }]}>Permisos</Text>
          </Text>
        </View>
        <View style={styles.permissionsList}>
          <View style={styles.permissionItem}>
            <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
            <Text style={[styles.permissionText, { color: colors.mutedForeground }]}>
              Gestionar categorías y subcategorías
            </Text>
          </View>
          <View style={styles.permissionItem}>
            <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
            <Text style={[styles.permissionText, { color: colors.mutedForeground }]}>
              Crear y editar productos
            </Text>
          </View>
          <View style={styles.permissionItem}>
            <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
            <Text style={[styles.permissionText, { color: colors.mutedForeground }]}>
              Ver reportes básicos
            </Text>
          </View>
          <View style={styles.permissionItem}>
            <Ionicons name="close-circle" size={16} color="#f44336" />
            <Text style={[styles.permissionText, styles.deniedText, { color: colors.mutedForeground }]}>
              Gestionar usuarios (Solo Admin)
            </Text>
          </View>
        </View>
      </ModernCard>

      {/* Statistics Cards */}
      <View style={styles.statsGrid}>
        {dashboardStats.map((stat, index) => (
          <ModernCard key={index} variant="glass" style={styles.statCard}>
            <View style={styles.statHeader}>
              <View style={[styles.statIcon, { backgroundColor: `${stat.color}20` }]}>
                <Ionicons name={stat.icon as any} size={24} color={stat.color} />
              </View>
              <ModernBadge 
                variant={stat.trend === 'up' ? 'success' : 'warning'}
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
          Tu Actividad <Text style={[styles.highlightText, { color: colors.primary }]}>Reciente</Text>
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
                <Text style={[styles.activityItemText, { color: colors.mutedForeground }]}>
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
            label="Conexión API" 
            status="operational" 
            description="Backend funcionando correctamente"
          />
          <StatusItem 
            label="Base de Datos" 
            status="operational" 
            description="MongoDB conectado"
          />
          <StatusItem 
            label="Permisos" 
            status="operational" 
            description="Coordinador - Acceso limitado"
          />
        </View>
      </ModernCard>
    </ScrollView>
  );

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'create': return '#4CAF50';
      case 'edit': return '#2196F3';
      case 'update': return '#FF9800';
      case 'delete': return '#f44336';
      default: return colors.primary;
    }
  };

  const getActivityIcon = (type: string): keyof typeof Ionicons.glyphMap => {
    switch (type) {
      case 'create': return 'add-circle';
      case 'edit': return 'create';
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
            userRole="coordinator"
            userName={`${userData?.firstName || ''} ${userData?.lastName || ''}`.trim() || 'Coordinador'}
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
const ModernCoordinatorDashboard: React.FC<ModernCoordinatorDashboardProps> = (props) => {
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
    marginLeft: -1,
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
  permissionsCard: {
    marginBottom: spacing.xl,
  },
  permissionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  permissionsTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: '700',
    marginLeft: spacing.sm,
  },
  highlightText: {
    fontWeight: '700',
  },
  permissionsList: {},
  permissionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  permissionText: {
    marginLeft: spacing.sm,
    fontSize: typography.sizes.sm,
  },
  deniedText: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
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
  activityItemText: {
    fontSize: typography.sizes.sm,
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

export default ModernCoordinatorDashboard;
