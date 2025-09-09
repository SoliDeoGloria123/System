import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from './SimpleAuthContext';

const { width } = Dimensions.get('window');

// Colores simples
const colors = {
  background: '#0f172a',
  surface: '#1e293b',
  card: '#334155',
  primary: '#0891b2',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  text: '#f8fafc',
  textSecondary: '#94a3b8',
  border: '#475569',
};

const SimpleDashboard = () => {
  const { user, logout } = useAuth();
  const [activeSection, setActiveSection] = useState('dashboard');

  // Módulos disponibles
  const modules = [
    { id: 'dashboard', title: 'Dashboard', icon: 'home', color: colors.primary },
    { id: 'products', title: 'Productos', icon: 'cube', color: colors.success },
    { id: 'categories', title: 'Categorías', icon: 'folder', color: colors.warning },
    { id: 'users', title: 'Usuarios', icon: 'people', color: colors.error },
  ];

  // Estadísticas
  const stats = [
    { title: 'Usuarios', value: '156', icon: 'people', color: colors.primary },
    { title: 'Productos', value: '2,847', icon: 'cube', color: colors.success },
    { title: 'Categorías', value: '24', icon: 'folder', color: colors.warning },
    { title: 'Ventas', value: '$12,450', icon: 'cash', color: colors.error },
  ];

  const renderDashboard = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      {/* Bienvenida */}
      <View style={styles.welcomeCard}>
        <Text style={styles.welcomeTitle}>
          ¡Bienvenido {user?.firstName || 'Administrador'}!
        </Text>
        <Text style={styles.welcomeSubtitle}>
          Panel de control del sistema de inventario
        </Text>
      </View>

      {/* Estadísticas */}
      <Text style={styles.sectionTitle}>Estadísticas</Text>
      <View style={styles.statsGrid}>
        {stats.map((stat, index) => (
          <View key={index} style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: `${stat.color}20` }]}>
              <Ionicons name={stat.icon as any} size={24} color={stat.color} />
            </View>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statTitle}>{stat.title}</Text>
          </View>
        ))}
      </View>

      {/* Módulos */}
      <Text style={styles.sectionTitle}>Módulos</Text>
      <View style={styles.modulesGrid}>
        {modules.slice(1).map((module) => (
          <TouchableOpacity
            key={module.id}
            style={styles.moduleCard}
            onPress={() => setActiveSection(module.id)}
          >
            <View style={[styles.moduleIcon, { backgroundColor: `${module.color}20` }]}>
              <Ionicons name={module.icon as any} size={32} color={module.color} />
            </View>
            <Text style={styles.moduleTitle}>{module.title}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );

  const renderModule = () => (
    <View style={styles.moduleView}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => setActiveSection('dashboard')}
      >
        <Ionicons name="arrow-back" size={24} color={colors.primary} />
        <Text style={styles.backText}>Volver al Dashboard</Text>
      </TouchableOpacity>
      
      <Text style={styles.moduleHeader}>
        {modules.find(m => m.id === activeSection)?.title}
      </Text>
      
      <View style={styles.comingSoon}>
        <Ionicons name="construct" size={48} color={colors.textSecondary} />
        <Text style={styles.comingSoonText}>Módulo en desarrollo</Text>
        <Text style={styles.comingSoonSubtext}>
          Esta funcionalidad estará disponible próximamente
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>Sistema Inventario</Text>
            <Text style={styles.headerSubtitle}>Panel de Administración</Text>
          </View>
          
          <TouchableOpacity style={styles.logoutButton} onPress={logout}>
            <Ionicons name="log-out" size={20} color={colors.error} />
          </TouchableOpacity>
        </View>

        {/* Navegación */}
        <View style={styles.navigation}>
          {modules.map((module) => (
            <TouchableOpacity
              key={module.id}
              style={[
                styles.navButton,
                activeSection === module.id && styles.navButtonActive
              ]}
              onPress={() => setActiveSection(module.id)}
            >
              <Ionicons 
                name={module.icon as any} 
                size={20} 
                color={activeSection === module.id ? module.color : colors.textSecondary} 
              />
              <Text style={[
                styles.navButtonText,
                activeSection === module.id && { color: module.color }
              ]}>
                {module.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Contenido */}
        {activeSection === 'dashboard' ? renderDashboard() : renderModule()}
      </SafeAreaView>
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
  
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  logoutButton: {
    padding: 8,
  },

  // Navigation
  navigation: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  navButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginHorizontal: 2,
  },
  navButtonActive: {
    backgroundColor: colors.card,
  },
  navButtonText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginLeft: 4,
    fontWeight: '500',
  },

  // Content
  content: {
    flex: 1,
    padding: 20,
  },
  
  // Welcome
  welcomeCard: {
    backgroundColor: colors.card,
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },

  // Sections
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 15,
    marginTop: 10,
  },

  // Stats
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
    marginBottom: 20,
  },
  statCard: {
    width: (width - 40 - 24) / 2,
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 6,
    marginBottom: 12,
    alignItems: 'center',
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },

  // Modules
  modulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  moduleCard: {
    width: (width - 40 - 24) / 2,
    backgroundColor: colors.card,
    padding: 20,
    borderRadius: 12,
    marginHorizontal: 6,
    marginBottom: 12,
    alignItems: 'center',
  },
  moduleIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  moduleTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
    textAlign: 'center',
  },

  // Module View
  moduleView: {
    flex: 1,
    padding: 20,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  backText: {
    fontSize: 16,
    color: colors.primary,
    marginLeft: 8,
    fontWeight: '500',
  },
  moduleHeader: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 30,
  },
  comingSoon: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  comingSoonText: {
    fontSize: 18,
    fontWeight: '500',
    color: colors.textSecondary,
    marginTop: 16,
  },
  comingSoonSubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    opacity: 0.7,
  },
});

export default SimpleDashboard;
