import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
  Animated,
  Platform,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from './SimpleAuthContext';
import ProductsModuleSimple from './ProductsModuleSimple';

const { width, height } = Dimensions.get('window');

// Premium Color Palette - Exactly as specified
const COLORS = {
  black: '#000000',
  white: '#ffffff', 
  blue: '#1b62fc',
  whiteOpaque: 'rgba(255, 255, 255, 0.6)',
  whiteTransparent: 'rgba(255, 255, 255, 0.1)',
};

// Typography System - Figtree & Instrument Serif
const FONTS = {
  figtree: Platform.select({ 
    ios: 'Figtree', 
    android: 'sans-serif',
    web: '"Figtree", -apple-system, BlinkMacSystemFont, sans-serif'
  }),
  instrumentSerif: Platform.select({ 
    ios: 'InstrumentSerif-Italic', 
    android: 'serif',
    web: '"Instrument Serif", "Times New Roman", serif'
  }),
};

// Animated Paper Shader Background Component
const AnimatedShaderBackground: React.FC = () => {
  const [animValue] = useState(new Animated.Value(0));

  useEffect(() => {
    const animate = () => {
      Animated.sequence([
        Animated.timing(animValue, {
          toValue: 1,
          duration: 8000,
          useNativeDriver: false,
        }),
        Animated.timing(animValue, {
          toValue: 0,
          duration: 8000,
          useNativeDriver: false,
        }),
      ]).start(() => animate());
    };
    animate();
  }, []);

  return (
    <View style={StyleSheet.absoluteFill}>
      {/* Base Black Background */}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: COLORS.black }]} />
      
      {/* Animated Shader Layers */}
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            opacity: animValue.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: [0.1, 0.3, 0.1],
            }),
          },
        ]}
      >
        <LinearGradient
          colors={[
            'rgba(27, 98, 252, 0.05)',
            'rgba(0, 0, 0, 0)',
            'rgba(255, 255, 255, 0.02)',
            'rgba(0, 0, 0, 0)',
          ]}
          locations={[0, 0.3, 0.7, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Secondary Shader Layer */}
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            opacity: animValue.interpolate({
              inputRange: [0, 1],
              outputRange: [0.05, 0.15],
            }),
            transform: [{
              translateX: animValue.interpolate({
                inputRange: [0, 1],
                outputRange: [-50, 50],
              }),
            }],
          },
        ]}
      >
        <LinearGradient
          colors={[
            'rgba(0, 0, 0, 0)',
            'rgba(255, 255, 255, 0.03)',
            'rgba(27, 98, 252, 0.08)',
            'rgba(0, 0, 0, 0)',
          ]}
          locations={[0, 0.4, 0.6, 1]}
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
};

// Main Premium Dashboard Component
const PremiumBlackDashboardV2: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeModule, setActiveModule] = useState('dashboard');

  const handleLogout = () => {
    logout();
  };

  const renderDashboardContent = () => (
    <View style={styles.mainContent}>
      {/* Badge */}
      <BlurView intensity={20} tint="light" style={styles.badge}>
        <View style={styles.badgeInner}>
          <Text style={styles.badgeText}>Administrador Premium</Text>
        </View>
      </BlurView>

      {/* Main Title with Mixed Typography */}
      <View style={styles.titleContainer}>
        <Text style={styles.mainTitle}>
          Control{' '}
          <Text style={styles.titleAccent}>Beautiful</Text>
          {'\n'}del Sistema
        </Text>
      </View>

      {/* Description */}
      <Text style={styles.description}>
        Dashboard empresarial premium con efectos visuales avanzados.
        Gestión completa de inventario con tecnología de vanguardia.
      </Text>

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={styles.primaryButton}
          onPress={() => setActiveModule('productos')}
        >
          <Text style={styles.primaryButtonText}>Gestionar Productos</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.secondaryButton}
          onPress={() => setActiveModule('usuarios')}
        >
          <Text style={styles.secondaryButtonText}>Ver Usuarios</Text>
        </TouchableOpacity>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        {[
          { label: 'Productos', value: '2,847', color: COLORS.blue },
          { label: 'Usuarios', value: '156', color: COLORS.white },
          { label: 'Categorías', value: '24', color: COLORS.blue },
        ].map((stat, index) => (
          <BlurView key={index} intensity={15} tint="light" style={styles.statCard}>
            <Text style={[styles.statValue, { color: stat.color }]}>
              {stat.value}
            </Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </BlurView>
        ))}
      </View>
    </View>
  );

  const renderModuleContent = () => {
    switch (activeModule) {
      case 'productos':
        return (
          <ProductsModuleSimple
            userRole="admin"
            onBack={() => setActiveModule('dashboard')}
            theme={{ 
              background: COLORS.black,
              text: COLORS.white,
              primary: COLORS.blue,
            }}
            isDark={true}
          />
        );
      default:
        return renderDashboardContent();
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.black} />
      
      {/* Animated Shader Background */}
      <AnimatedShaderBackground />

      <SafeAreaProvider>
        <SafeAreaView style={styles.safeArea}>
          {/* Translucent Header */}
          <BlurView intensity={30} tint="dark" style={styles.header}>
            <View style={styles.headerContent}>
              {/* Logo */}
              <View style={styles.logo}>
                <Text style={styles.logoText}>Sistema</Text>
              </View>

              {/* Navigation */}
              <View style={styles.navigation}>
                {['Dashboard', 'Productos', 'Usuarios'].map((item) => (
                  <TouchableOpacity
                    key={item}
                    style={[
                      styles.navItem,
                      activeModule === item.toLowerCase() && styles.navItemActive
                    ]}
                    onPress={() => setActiveModule(item.toLowerCase())}
                  >
                    <Text style={[
                      styles.navText,
                      activeModule === item.toLowerCase() && styles.navTextActive
                    ]}>
                      {item}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* CTA Button */}
              <TouchableOpacity style={styles.ctaButton} onPress={handleLogout}>
                <Text style={styles.ctaText}>Salir</Text>
                <Ionicons name="log-out-outline" size={16} color={COLORS.black} />
              </TouchableOpacity>
            </View>
          </BlurView>

          {/* Main Content Area */}
          <View style={styles.contentArea}>
            {renderModuleContent()}
          </View>

          {/* Decorative Animated Circle */}
          {activeModule === 'dashboard' && (
            <View style={styles.decorativeContainer}>
              <View style={styles.decorativeCircle}>
                <View style={styles.circleInner}>
                  <Text style={styles.circleText}>ADMIN</Text>
                </View>
              </View>
            </View>
          )}
        </SafeAreaView>
      </SafeAreaProvider>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black,
  },
  safeArea: {
    flex: 1,
  },

  // Header Styles - Translucent with backdrop-blur
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.whiteTransparent,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
    height: 70,
  },
  logo: {
    flex: 1,
  },
  logoText: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.white,
    letterSpacing: -0.5,
  },

  // Navigation Styles
  navigation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 32,
    flex: 2,
    justifyContent: 'center',
  },
  navItem: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  navItemActive: {
    backgroundColor: COLORS.whiteTransparent,
  },
  navText: {
    fontSize: 14,
    color: COLORS.whiteOpaque,
    fontWeight: '500',
  },
  navTextActive: {
    color: COLORS.white,
    fontWeight: '600',
  },

  // CTA Button
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
    flex: 1,
    justifyContent: 'flex-end',
  },
  ctaText: {
    fontSize: 14,
    color: COLORS.black,
    fontWeight: '600',
  },

  // Content Area
  contentArea: {
    flex: 1,
    paddingTop: 90,
  },

  // Main Content - Bottom left positioning
  mainContent: {
    position: 'absolute',
    bottom: 120,
    left: 24,
    maxWidth: width * 0.6,
    zIndex: 100,
  },

  // Badge Styles
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 24,
  },
  badgeInner: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: COLORS.whiteTransparent,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    color: COLORS.white,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Title Container
  titleContainer: {
    marginBottom: 16,
  },
  mainTitle: {
    fontSize: width > 768 ? 64 : 48,
    lineHeight: width > 768 ? 70 : 54,
    color: COLORS.white,
    fontWeight: '700',
    letterSpacing: -2,
  },
  titleAccent: {
    fontStyle: 'italic',
    color: COLORS.blue,
    fontWeight: '400',
  },

  // Description
  description: {
    fontSize: 14,
    color: COLORS.whiteOpaque,
    lineHeight: 20,
    marginBottom: 32,
    maxWidth: '90%',
  },

  // Button Container
  buttonContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 40,
  },

  // Primary Button
  primaryButton: {
    backgroundColor: COLORS.white,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  primaryButtonText: {
    fontSize: 14,
    color: COLORS.black,
    fontWeight: '600',
  },

  // Secondary Button
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.white,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  secondaryButtonText: {
    fontSize: 14,
    color: COLORS.white,
    fontWeight: '500',
  },

  // Stats Container
  statsContainer: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
  },
  statCard: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.whiteTransparent,
    minWidth: 80,
    alignItems: 'center',
    overflow: 'hidden',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.whiteOpaque,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Decorative Circle
  decorativeContainer: {
    position: 'absolute',
    bottom: 60,
    right: 40,
    zIndex: 50,
  },
  decorativeCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: COLORS.whiteTransparent,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  circleInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleText: {
    fontSize: 12,
    color: COLORS.white,
    fontWeight: '600',
    letterSpacing: 2,
  },
});

export default PremiumBlackDashboardV2;
