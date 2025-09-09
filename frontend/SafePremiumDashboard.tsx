import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
  StatusBar,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from './SimpleAuthContext';
import ProductsModuleSimple from './ProductsModuleSimple';

const { width, height } = Dimensions.get('window');

// Responsive breakpoints
const getDeviceType = () => {
  if (width >= 1024) return 'desktop';
  if (width >= 768) return 'tablet';
  return 'mobile';
};

// Premium color system
const colors = {
  // Background colors
  background: '#0f172a',
  surface: 'rgba(30, 41, 59, 0.8)',
  card: 'rgba(51, 65, 85, 0.9)',
  
  // Primary colors
  primary: '#0891b2',
  secondary: '#6366f1',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  
  // Text colors
  text: '#f8fafc',
  textSecondary: 'rgba(248, 250, 252, 0.7)',
  textMuted: 'rgba(248, 250, 252, 0.5)',
  
  // Border colors
  border: 'rgba(148, 163, 184, 0.2)',
  borderActive: 'rgba(8, 145, 178, 0.5)',
  
  // Glass effects
  glass: 'rgba(255, 255, 255, 0.1)',
  glassActive: 'rgba(8, 145, 178, 0.2)',
};

// Admin modules configuration
const adminModules = [
  {
    id: 'dashboard',
    title: 'Dashboard Principal',
    icon: 'analytics',
    color: colors.primary,
    description: 'Panel de control general',
  },
  {
    id: 'products',
    title: 'Gestión de Productos',
    icon: 'cube',
    color: colors.secondary,
    description: 'Control completo de inventario',
  },
  {
    id: 'categories',
    title: 'Categorías',
    icon: 'folder',
    color: colors.success,
    description: 'Organización de productos',
  },
  {
    id: 'users',
    title: 'Usuarios',
    icon: 'people',
    color: colors.warning,
    description: 'Gestión de accesos',
  },
  {
    id: 'reports',
    title: 'Reportes',
    icon: 'document-text',
    color: colors.error,
    description: 'Análisis empresarial',
  },
];

// Statistics data
const adminStats = [
  {
    title: 'Total Usuarios',
    value: '156',
    change: '+12%',
    icon: 'people',
    color: colors.primary,
  },
  {
    title: 'Productos Activos',
    value: '2,847',
    change: '+8%',
    icon: 'cube',
    color: colors.success,
  },
  {
    title: 'Categorías',
    value: '24',
    change: '+2',
    icon: 'folder',
    color: colors.secondary,
  },
  {
    title: 'Valor Inventario',
    value: '$1,245,890',
    change: '+15%',
    icon: 'cash',
    color: colors.warning,
  },
];

interface SafePremiumDashboardProps {
  userData?: any;
  onLogout?: () => void;
  currentModule?: string;
  onBack?: () => void;
}

const SafePremiumDashboard: React.FC<SafePremiumDashboardProps> = ({
  userData,
  onLogout,
  currentModule,
  onBack,
}) => {
  const { user, logout } = useAuth();
  const [activeSection, setActiveSection] = useState(currentModule || 'dashboard');
  const device = getDeviceType();

  const handleLogout = () => {
    if (logout) logout();
    if (onLogout) onLogout();
  };

  // Render main dashboard content
  const renderDashboardContent = () => (
    <ScrollView style={styles.mainContent} showsVerticalScrollIndicator={false}>
      {/* Welcome Section */}
      <View style={styles.welcomeCard}>
        <LinearGradient
          colors={['rgba(8, 145, 178, 0.1)', 'rgba(99, 102, 241, 0.05)']}
          style={StyleSheet.absoluteFill}
        />
        <Text style={[styles.welcomeTitle, { fontFamily: Platform.select({ ios: 'Figtree-Bold', android: 'sans-serif' }) }]}>
          ¡Bienvenido{' '}
          <Text style={[styles.welcomeAccent, { fontFamily: Platform.select({ ios: 'InstrumentSerif-Italic', android: 'serif' }) }]}>
            Administrador
          </Text>
          !
        </Text>
        <Text style={styles.welcomeDescription}>
          Panel de control empresarial premium para gestión completa del sistema de inventario.
          Controla usuarios, productos, categorías y genera reportes avanzados.
        </Text>
      </View>

      {/* Statistics Grid */}
      <Text style={[styles.sectionTitle, { fontFamily: Platform.select({ ios: 'Figtree-Bold', android: 'sans-serif-medium' }) }]}>
        Estadísticas Principales
      </Text>
      <View style={[styles.statsGrid, { flexDirection: device === 'mobile' ? 'column' : 'row' }]}>
        {adminStats.map((stat, index) => (
          <View
            key={index}
            style={[
              styles.statCard,
              {
                flex: device === 'mobile' ? 1 : 0.25,
                marginRight: device !== 'mobile' && index < adminStats.length - 1 ? 16 : 0,
                marginBottom: 16,
              }
            ]}
          >
            <LinearGradient
              colors={['rgba(51, 65, 85, 0.9)', 'rgba(71, 85, 105, 0.7)']}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.statHeader}>
              <View style={[styles.statIcon, { backgroundColor: `${stat.color}20` }]}>
                <Ionicons name={stat.icon as any} size={24} color={stat.color} />
              </View>
              <View style={[styles.trendBadge, { backgroundColor: `${colors.success}20` }]}>
                <Text style={[styles.trendText, { color: colors.success }]}>
                  {stat.change}
                </Text>
              </View>
            </View>
            <Text style={[styles.statValue, { color: stat.color }]}>
              {stat.value}
            </Text>
            <Text style={[styles.statTitle, { color: colors.textSecondary }]}>
              {stat.title}
            </Text>
          </View>
        ))}
      </View>

      {/* Admin Modules Grid */}
      <Text style={[styles.sectionTitle, { fontFamily: Platform.select({ ios: 'Figtree-Bold', android: 'sans-serif-medium' }) }]}>
        Módulos de{' '}
        <Text style={[styles.sectionAccent, { fontFamily: Platform.select({ ios: 'InstrumentSerif-Italic', android: 'serif' }) }]}>
          Administración
        </Text>
      </Text>
      <View style={styles.modulesGrid}>
        {adminModules.slice(1).map((module) => (
          <TouchableOpacity
            key={module.id}
            style={styles.moduleCard}
            onPress={() => setActiveSection(module.id)}
          >
            <LinearGradient
              colors={['rgba(51, 65, 85, 0.9)', 'rgba(71, 85, 105, 0.7)']}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.moduleContent}>
              <View style={[styles.moduleIcon, { backgroundColor: `${module.color}20` }]}>
                <Ionicons name={module.icon as any} size={28} color={module.color} />
              </View>
              <View style={styles.moduleInfo}>
                <Text style={[styles.moduleTitle, { color: colors.text }]}>
                  {module.title}
                </Text>
                <Text style={[styles.moduleDescription, { color: colors.textMuted }]}>
                  {module.description}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );

  // Render specific module content
  const renderModuleContent = () => {
    switch (activeSection) {
      case 'products':
        return (
          <ProductsModuleSimple
            userRole="admin"
            onBack={() => setActiveSection('dashboard')}
            theme={colors}
            isDark={true}
          />
        );
      case 'dashboard':
      default:
        return renderDashboardContent();
    }
  };

  return (
    <View style={styles.container}>
      {/* Animated Background */}
      <LinearGradient
        colors={[colors.background, '#1e293b', '#334155']}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaProvider>
        <SafeAreaView style={styles.safeArea}>
          <StatusBar
            barStyle="light-content"
            backgroundColor="transparent"
            translucent
          />

          {/* Header */}
          <View style={styles.header}>
            <LinearGradient
              colors={['rgba(30, 41, 59, 0.8)', 'rgba(51, 65, 85, 0.6)']}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.headerContent}>
              <View style={styles.headerLeft}>
                <Text style={[styles.headerTitle, { color: colors.text }]}>
                  {adminModules.find(m => m.id === activeSection)?.title || 'Dashboard'}
                </Text>
                <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
                  Panel de administración empresarial
                </Text>
              </View>

              <View style={styles.headerActions}>
                {activeSection !== 'dashboard' && (
                  <TouchableOpacity
                    style={[styles.headerButton, { backgroundColor: `${colors.primary}20` }]}
                    onPress={() => setActiveSection('dashboard')}
                  >
                    <Ionicons name="home" size={20} color={colors.primary} />
                  </TouchableOpacity>
                )}
                
                <TouchableOpacity
                  style={[styles.headerButton, { backgroundColor: `${colors.error}20` }]}
                  onPress={handleLogout}
                >
                  <Ionicons name="log-out" size={20} color={colors.error} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Content Area */}
          <View style={styles.content}>
            {renderModuleContent()}
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  safeArea: {
    flex: 1,
  },
  
  // Header Styles
  header: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    position: 'relative',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    paddingVertical: 24,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Content Styles
  content: {
    flex: 1,
  },
  mainContent: {
    flex: 1,
    padding: getDeviceType() === 'mobile' ? 16 : 24,
  },

  // Welcome Section
  welcomeCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: colors.border,
  },
  welcomeTitle: {
    fontSize: getDeviceType() === 'mobile' ? 24 : 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  welcomeAccent: {
    fontSize: getDeviceType() === 'mobile' ? 24 : 28,
    fontWeight: '400',
    color: colors.primary,
  },
  welcomeDescription: {
    fontSize: 16,
    lineHeight: 24,
    color: colors.textSecondary,
  },

  // Section Titles
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 16,
    marginTop: 8,
  },
  sectionAccent: {
    fontSize: 20,
    fontWeight: '400',
    color: colors.primary,
  },

  // Stats Grid
  statsGrid: {
    marginBottom: 32,
    gap: 16,
  },
  statCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    position: 'relative',
    minHeight: 140,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 0,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trendBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  trendText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '700',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  statTitle: {
    fontSize: 14,
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 4,
  },

  // Modules Grid
  modulesGrid: {
    gap: 16,
    marginBottom: 32,
  },
  moduleCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    position: 'relative',
    minHeight: 80,
  },
  moduleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    position: 'relative',
  },
  moduleIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  moduleInfo: {
    flex: 1,
  },
  moduleTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  moduleDescription: {
    fontSize: 14,
  },
});

export default SafePremiumDashboard;
