import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Dimensions,
  StatusBar,
  TouchableOpacity,
  Platform,
  Modal,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

// Theme hook with fallback
import { useAuth } from './SimpleAuthContext';

// Import modules with fallback
import ProductsModuleSimple from './ProductsModuleSimple';

const { width, height } = Dimensions.get('window');

// Responsive system following your specifications
const BREAKPOINTS = {
  mobile: 768,
  tablet: 1024,
  desktop: Infinity
};

const getDeviceType = () => {
  if (width >= BREAKPOINTS.tablet) return 'desktop';
  if (width >= BREAKPOINTS.mobile) return 'tablet';
  return 'mobile';
};

// CSS Variables system as specified
const CSS_VARS = {
  // Premium Colors
  primary: '#0891b2',
  secondary: '#6366f1', 
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  
  // Surfaces
  background: '#0f172a',
  surface: 'rgba(30, 41, 59, 0.7)',
  card: 'rgba(51, 65, 85, 0.8)',
  
  // Text
  text: '#f8fafc',
  textSecondary: 'rgba(248, 250, 252, 0.7)',
  textMuted: 'rgba(248, 250, 252, 0.5)',
  
  // Borders
  border: 'rgba(148, 163, 184, 0.2)',
  borderActive: 'rgba(8, 145, 178, 0.5)',
  
  // Glass effects
  glass: 'rgba(255, 255, 255, 0.1)',
  glassActive: 'rgba(8, 145, 178, 0.2)',
};

// Typography system with Figtree/Instrument Serif
const FONTS = {
  regular: Platform.select({ ios: 'Figtree', android: 'Roboto' }),
  medium: Platform.select({ ios: 'Figtree-Medium', android: 'Roboto-Medium' }),
  bold: Platform.select({ ios: 'Figtree-Bold', android: 'Roboto-Bold' }),
  title: Platform.select({ ios: 'InstrumentSerif-Italic', android: 'serif' }),
};

interface PremiumAdminDashboardProps {
  userData: any;
  onLogout: () => void;
  onNavigate?: (module: string) => void;
  currentModule?: string;
  onBack?: () => void;
}

// Safe Theme Hook
const useTheme = () => {
  return {
    colors: CSS_VARS,
    isDark: true,
    toggleTheme: () => {},
  };
};

// Admin Modules Configuration
const ADMIN_MODULES = [
  {
    id: 'dashboard',
    label: 'Dashboard Principal',
    icon: 'analytics',
    color: CSS_VARS.primary,
    description: 'Panel de control general'
  },
  {
    id: 'products',
    label: 'Gestión de Productos',
    icon: 'cube',
    color: CSS_VARS.secondary,
    description: 'Control de inventario'
  },
  {
    id: 'categories',
    label: 'Categorías',
    icon: 'folder',
    color: CSS_VARS.success,
    description: 'Organización de productos'
  },
  {
    id: 'users',
    label: 'Usuarios',
    icon: 'people',
    color: CSS_VARS.warning,
    description: 'Gestión de accesos'
  },
  {
    id: 'reports',
    label: 'Reportes',
    icon: 'document-text',
    color: CSS_VARS.error,
    description: 'Análisis avanzados'
  }
];

// Statistics data
const ADMIN_STATS = [
  {
    title: 'Total Usuarios',
    value: '156',
    change: '+12%',
    icon: 'people',
    color: CSS_VARS.primary,
    trend: 'up'
  },
  {
    title: 'Productos Activos',
    value: '2,847',
    change: '+8%',
    icon: 'cube',
    color: CSS_VARS.success,
    trend: 'up'
  },
  {
    title: 'Categorías',
    value: '24',
    change: '+2',
    icon: 'folder',
    color: CSS_VARS.secondary,
    trend: 'up'
  },
  {
    title: 'Valor Inventario',
    value: '$1,245,890',
    change: '+15%',
    icon: 'cash',
    color: CSS_VARS.warning,
    trend: 'up'
  }
];

// Sidebar Component
const PremiumSidebar: React.FC<{
  activeSection: string;
  onSectionChange: (section: string) => void;
  isOpen: boolean;
  onClose: () => void;
  userData: any;
  onLogout: () => void;
}> = ({ activeSection, onSectionChange, isOpen, onClose, userData, onLogout }) => {
  const device = getDeviceType();
  const isMobile = device === 'mobile';

  const sidebarContent = (
    <View style={[styles.sidebar, isMobile && styles.sidebarMobile]}>
      <LinearGradient
        colors={['rgba(15, 23, 42, 0.95)', 'rgba(30, 41, 59, 0.9)']}
        style={StyleSheet.absoluteFill}
      />

      {/* Header */}
      <View style={[styles.sidebarHeader, { borderBottomColor: CSS_VARS.border }]}>
        <Text style={[styles.logoText, { fontFamily: FONTS.bold }]}>
          Sistema{' '}
          <Text style={[styles.logoAccent, { fontFamily: FONTS.title, color: CSS_VARS.primary }]}>
            Inventario
          </Text>
        </Text>
        {isMobile && (
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={CSS_VARS.text} />
          </TouchableOpacity>
        )}
      </View>

      {/* User Profile */}
      <View style={styles.userProfile}>
        <View style={[styles.userAvatar, { backgroundColor: `${CSS_VARS.primary}20` }]}>
          <Ionicons name="person" size={24} color={CSS_VARS.primary} />
        </View>
        <View style={styles.userInfo}>
          <Text style={[styles.userName, { color: CSS_VARS.text }]}>
            {userData?.firstName || 'Admin'} {userData?.lastName || ''}
          </Text>
          <View style={[styles.roleBadge, { backgroundColor: `${CSS_VARS.error}20` }]}>
            <Text style={[styles.roleText, { color: CSS_VARS.error }]}>ADMINISTRADOR</Text>
          </View>
        </View>
      </View>

      {/* Navigation */}
      <ScrollView style={styles.navigation} showsVerticalScrollIndicator={false}>
        {ADMIN_MODULES.map((module) => (
          <TouchableOpacity
            key={module.id}
            style={[
              styles.navItem,
              {
                backgroundColor: activeSection === module.id ? CSS_VARS.glassActive : 'transparent',
                borderLeftColor: activeSection === module.id ? module.color : 'transparent',
              }
            ]}
            onPress={() => {
              onSectionChange(module.id);
              if (isMobile) onClose();
            }}
          >
            <View style={[styles.navIcon, { backgroundColor: `${module.color}20` }]}>
              <Ionicons
                name={module.icon as any}
                size={20}
                color={module.color}
              />
            </View>
            <View style={styles.navContent}>
              <Text style={[
                styles.navTitle,
                {
                  color: activeSection === module.id ? CSS_VARS.text : CSS_VARS.textSecondary,
                  fontFamily: FONTS.medium
                }
              ]}>
                {module.label}
              </Text>
              <Text style={[styles.navDescription, { color: CSS_VARS.textMuted }]}>
                {module.description}
              </Text>
            </View>
          </TouchableOpacity>
        ))}

        {/* Logout */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={onLogout}
        >
          <Ionicons name="log-out-outline" size={20} color={CSS_VARS.error} />
          <Text style={[styles.logoutText, { color: CSS_VARS.error }]}>
            Cerrar Sesión
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );

  if (isMobile) {
    return (
      <Modal
        visible={isOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={onClose}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity 
            style={styles.modalBackdrop} 
            onPress={onClose}
          />
          {sidebarContent}
        </View>
      </Modal>
    );
  }

  return sidebarContent;
};

// Header Component
const PremiumHeader: React.FC<{
  activeSection: string;
  onMenuToggle: () => void;
  userData: any;
}> = ({ activeSection, onMenuToggle, userData }) => {
  const device = getDeviceType();
  const isMobile = device === 'mobile';
  
  const currentModule = ADMIN_MODULES.find(m => m.id === activeSection);

  return (
    <View style={[styles.header, { borderBottomColor: CSS_VARS.border }]}>
      <LinearGradient
        colors={['rgba(30, 41, 59, 0.8)', 'rgba(51, 65, 85, 0.6)']}
        style={StyleSheet.absoluteFill}
      />
      
      <View style={styles.headerContent}>
        {isMobile && (
          <TouchableOpacity onPress={onMenuToggle} style={styles.menuButton}>
            <Ionicons name="menu" size={24} color={CSS_VARS.text} />
          </TouchableOpacity>
        )}
        
        <View style={styles.headerTitle}>
          <Text style={[styles.title, { color: CSS_VARS.text, fontFamily: FONTS.bold }]}>
            {currentModule?.label || 'Dashboard'}
          </Text>
          <Text style={[styles.subtitle, { color: CSS_VARS.textSecondary }]}>
            Panel de administración empresarial
          </Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerAction}>
            <Ionicons name="notifications-outline" size={24} color={CSS_VARS.text} />
            <View style={[styles.notificationBadge, { backgroundColor: CSS_VARS.error }]}>
              <Text style={styles.notificationCount}>3</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

// Stats Card Component
const StatCard: React.FC<{
  stat: typeof ADMIN_STATS[0];
  style?: any;
}> = ({ stat, style }) => (
  <View style={[styles.statCard, style]}>
    <LinearGradient
      colors={['rgba(51, 65, 85, 0.9)', 'rgba(71, 85, 105, 0.7)']}
      style={StyleSheet.absoluteFill}
    />
    <View style={styles.statContent}>
      <View style={styles.statHeader}>
        <View style={[styles.statIconContainer, { backgroundColor: `${stat.color}20` }]}>
          <Ionicons name={stat.icon as any} size={24} color={stat.color} />
        </View>
        <View style={[styles.trendBadge, { backgroundColor: `${CSS_VARS.success}20` }]}>
          <Text style={[styles.trendText, { color: CSS_VARS.success }]}>
            {stat.change}
          </Text>
        </View>
      </View>
      <Text style={[styles.statValue, { color: stat.color, fontFamily: FONTS.bold }]}>
        {stat.value}
      </Text>
      <Text style={[styles.statTitle, { color: CSS_VARS.textSecondary, fontFamily: FONTS.medium }]}>
        {stat.title}
      </Text>
    </View>
  </View>
);

// Main Dashboard Content
const MainDashboardContent: React.FC<{
  userData: any;
  onModuleSelect: (moduleId: string) => void;
}> = ({ userData, onModuleSelect }) => {
  const device = getDeviceType();
  const gridCols = device === 'desktop' ? 4 : device === 'tablet' ? 2 : 1;

  return (
    <ScrollView style={styles.mainContent} showsVerticalScrollIndicator={false}>
      {/* Welcome Section */}
      <View style={styles.welcomeSection}>
        <LinearGradient
          colors={['rgba(8, 145, 178, 0.1)', 'rgba(99, 102, 241, 0.05)']}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.welcomeContent}>
          <Text style={[styles.welcomeTitle, { color: CSS_VARS.text, fontFamily: FONTS.bold }]}>
            ¡Bienvenido{' '}
            <Text style={[styles.welcomeAccent, { color: CSS_VARS.primary, fontFamily: FONTS.title }]}>
              Administrador
            </Text>
            !
          </Text>
          <Text style={[styles.welcomeDescription, { color: CSS_VARS.textSecondary }]}>
            Control total del sistema de inventario empresarial. 
            Gestiona usuarios, productos, categorías y genera reportes avanzados.
          </Text>
        </View>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsSection}>
        <Text style={[styles.sectionTitle, { color: CSS_VARS.text, fontFamily: FONTS.bold }]}>
          Estadísticas Principales
        </Text>
        <View style={[styles.statsGrid, { flexDirection: gridCols === 1 ? 'column' : 'row' }]}>
          {ADMIN_STATS.map((stat, index) => (
            <StatCard 
              key={index} 
              stat={stat} 
              style={{
                flex: gridCols === 1 ? 1 : 1/gridCols,
                marginRight: gridCols > 1 && index % gridCols !== gridCols - 1 ? 16 : 0,
                marginBottom: 16,
              }}
            />
          ))}
        </View>
      </View>

      {/* Modules Grid */}
      <View style={styles.modulesSection}>
        <Text style={[styles.sectionTitle, { color: CSS_VARS.text, fontFamily: FONTS.bold }]}>
          Módulos de{' '}
          <Text style={[styles.sectionAccent, { color: CSS_VARS.primary, fontFamily: FONTS.title }]}>
            Administración
          </Text>
        </Text>
        <View style={styles.modulesGrid}>
          {ADMIN_MODULES.slice(1).map((module) => (
            <TouchableOpacity
              key={module.id}
              style={styles.moduleCard}
              onPress={() => onModuleSelect(module.id)}
            >
              <LinearGradient
                colors={['rgba(51, 65, 85, 0.9)', 'rgba(71, 85, 105, 0.7)']}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.moduleContent}>
                <View style={[styles.moduleIcon, { backgroundColor: `${module.color}20` }]}>
                  <Ionicons name={module.icon as any} size={28} color={module.color} />
                </View>
                <Text style={[styles.moduleTitle, { color: CSS_VARS.text, fontFamily: FONTS.medium }]}>
                  {module.label}
                </Text>
                <Text style={[styles.moduleDescription, { color: CSS_VARS.textMuted }]}>
                  {module.description}
                </Text>
                <View style={styles.moduleArrow}>
                  <Ionicons name="chevron-forward" size={20} color={CSS_VARS.textSecondary} />
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

// Main Dashboard Component
const PremiumAdminDashboard: React.FC<PremiumAdminDashboardProps> = ({
  userData,
  onLogout,
  currentModule,
  onBack,
}) => {
  const { user, logout } = useAuth();
  const [activeSection, setActiveSection] = useState(currentModule || 'dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const device = getDeviceType();

  useEffect(() => {
    if (currentModule) {
      setActiveSection(currentModule);
    }
  }, [currentModule]);

  const handleSectionChange = (sectionId: string) => {
    setActiveSection(sectionId);
    if (onBack) onBack();
  };

  const handleLogout = () => {
    setSidebarOpen(false);
    if (logout) logout();
    if (onLogout) onLogout();
  };

  const renderModuleContent = () => {
    switch (activeSection) {
      case 'products':
        return (
          <ProductsModuleSimple
            userRole="admin"
            onBack={() => setActiveSection('dashboard')}
            theme={CSS_VARS}
            isDark={true}
          />
        );
      case 'dashboard':
      default:
        return (
          <MainDashboardContent
            userData={userData || user}
            onModuleSelect={setActiveSection}
          />
        );
    }
  };

  return (
    <View style={styles.container}>
      {/* Background */}
      <LinearGradient
        colors={['#0f172a', '#1e293b', '#334155']}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaProvider>
        <SafeAreaView style={styles.safeArea}>
          <StatusBar
            barStyle="light-content"
            backgroundColor="transparent"
            translucent
          />

          <View style={styles.layout}>
            {/* Sidebar */}
            {device !== 'mobile' && (
              <View style={styles.sidebarContainer}>
                <PremiumSidebar
                  activeSection={activeSection}
                  onSectionChange={handleSectionChange}
                  isOpen={true}
                  onClose={() => {}}
                  userData={userData || user}
                  onLogout={handleLogout}
                />
              </View>
            )}

            {/* Main Content */}
            <View style={styles.mainContainer}>
              {/* Header */}
              <PremiumHeader
                activeSection={activeSection}
                onMenuToggle={() => setSidebarOpen(true)}
                userData={userData || user}
              />

              {/* Content */}
              <View style={styles.contentContainer}>
                {renderModuleContent()}
              </View>
            </View>

            {/* Mobile Sidebar */}
            <PremiumSidebar
              activeSection={activeSection}
              onSectionChange={handleSectionChange}
              isOpen={sidebarOpen}
              onClose={() => setSidebarOpen(false)}
              userData={userData || user}
              onLogout={handleLogout}
            />
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: CSS_VARS.background,
  },
  safeArea: {
    flex: 1,
  },
  layout: {
    flex: 1,
    flexDirection: 'row',
  },

  // Sidebar Styles
  sidebarContainer: {
    width: getDeviceType() === 'desktop' ? 320 : 280,
  },
  sidebar: {
    flex: 1,
    borderRightWidth: 1,
    borderRightColor: CSS_VARS.border,
    position: 'relative',
  },
  sidebarMobile: {
    width: 280,
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    zIndex: 1000,
    elevation: 16,
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
  },
  sidebarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 24,
    borderBottomWidth: 1,
  },
  logoText: {
    fontSize: 20,
    color: CSS_VARS.text,
    fontWeight: '700',
  },
  logoAccent: {
    fontSize: 20,
    fontWeight: '400',
  },
  closeButton: {
    padding: 8,
  },
  
  // User Profile
  userProfile: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    marginHorizontal: 16,
    marginVertical: 16,
    backgroundColor: CSS_VARS.surface,
    borderRadius: 16,
  },
  userAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
  },

  // Navigation
  navigation: {
    flex: 1,
    padding: 16,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderLeftWidth: 3,
  },
  navIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  navContent: {
    flex: 1,
  },
  navTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  navDescription: {
    fontSize: 12,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginTop: 20,
    borderRadius: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  logoutText: {
    marginLeft: 12,
    fontSize: 14,
    fontWeight: '500',
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    flexDirection: 'row',
  },
  modalBackdrop: {
    flex: 1,
  },

  // Main Container
  mainContainer: {
    flex: 1,
  },

  // Header
  header: {
    borderBottomWidth: 1,
    position: 'relative',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingVertical: 24,
  },
  menuButton: {
    marginRight: 16,
    padding: 4,
  },
  headerTitle: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerAction: {
    position: 'relative',
    padding: 8,
  },
  notificationBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationCount: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },

  // Content
  contentContainer: {
    flex: 1,
  },
  mainContent: {
    flex: 1,
    padding: getDeviceType() === 'mobile' ? 16 : 24,
  },

  // Welcome Section
  welcomeSection: {
    backgroundColor: CSS_VARS.card,
    borderRadius: 16,
    marginBottom: 24,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: CSS_VARS.border,
  },
  welcomeContent: {
    padding: 24,
    position: 'relative',
  },
  welcomeTitle: {
    fontSize: getDeviceType() === 'mobile' ? 24 : 28,
    fontWeight: '700',
    marginBottom: 12,
  },
  welcomeAccent: {
    fontSize: getDeviceType() === 'mobile' ? 24 : 28,
    fontWeight: '400',
  },
  welcomeDescription: {
    fontSize: 16,
    lineHeight: 24,
  },

  // Stats Section
  statsSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  sectionAccent: {
    fontSize: 20,
    fontWeight: '400',
  },
  statsGrid: {
    flexWrap: 'wrap',
    gap: 16,
  },
  statCard: {
    backgroundColor: CSS_VARS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: CSS_VARS.border,
    overflow: 'hidden',
    position: 'relative',
    minHeight: 140,
  },
  statContent: {
    padding: 20,
    position: 'relative',
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statIconContainer: {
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
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 14,
  },

  // Modules Section
  modulesSection: {
    marginBottom: 32,
  },
  modulesGrid: {
    gap: 16,
  },
  moduleCard: {
    backgroundColor: CSS_VARS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: CSS_VARS.border,
    overflow: 'hidden',
    position: 'relative',
    minHeight: 120,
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
  moduleTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    flex: 1,
  },
  moduleDescription: {
    fontSize: 14,
    position: 'absolute',
    bottom: 20,
    left: 92,
    right: 60,
  },
  moduleArrow: {
    opacity: 0.6,
  },
});

export default PremiumAdminDashboard;
