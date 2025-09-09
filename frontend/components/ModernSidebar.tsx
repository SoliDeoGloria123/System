import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { typography, shadows } from '../styles/themes';

interface SidebarItem {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  description?: string;
}

interface ModernSidebarProps {
  items: SidebarItem[];
  activeItem: string;
  onItemPress: (itemId: string) => void;
  userRole: string;
  userName: string;
  onLogout: () => void;
  onToggleTheme: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

const ModernSidebar: React.FC<ModernSidebarProps> = ({
  items,
  activeItem,
  onItemPress,
  userRole,
  userName,
  onLogout,
  onToggleTheme,
  collapsed = false,
  onToggleCollapse,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <View style={[styles.sidebar, { backgroundColor: colors.card }]}>
      {/* Blur background */}
      <BlurView
        intensity={20}
        style={StyleSheet.absoluteFillObject}
        tint={isDark ? 'dark' : 'light'}
      />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={[styles.avatarText, { color: colors.primaryForeground }]}>
              {userName.charAt(0).toUpperCase()}
            </Text>
          </View>
          {!collapsed && (
            <View>
              <Text style={[styles.userName, { color: colors.foreground }]} numberOfLines={1}>
                {userName}
              </Text>
              <Text style={[styles.userRole, { color: colors.mutedForeground }]}>
                {userRole === 'admin' ? 'Administrador' : 'Coordinador'}
              </Text>
            </View>
          )}
        </View>

        {/* Collapse toggle */}
        {onToggleCollapse && (
          <TouchableOpacity onPress={onToggleCollapse} style={styles.collapseButton}>
            <Ionicons
              name={collapsed ? 'chevron-forward' : 'chevron-back'}
              size={20}
              color={colors.mutedForeground}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Navigation Items */}
      <View style={styles.navigation}>
        {items.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.navItem,
              activeItem === item.id && [styles.navItemActive, { backgroundColor: `${colors.primary}20` }],
            ]}
            onPress={() => onItemPress(item.id)}
            activeOpacity={0.7}
          >
            <View style={[
              styles.iconContainer,
              activeItem === item.id && { backgroundColor: colors.primary }
            ]}>
              <Ionicons
                name={item.icon}
                size={22}
                color={activeItem === item.id ? colors.primaryForeground : item.color}
              />
            </View>
            {!collapsed && (
              <View style={styles.navItemContent}>
                <Text style={[
                  styles.navItemTitle,
                  {
                    color: activeItem === item.id ? colors.primary : colors.foreground,
                    fontWeight: activeItem === item.id ? '600' : '500',
                  }
                ]}>
                  {item.title}
                </Text>
                {item.description && (
                  <Text style={[styles.navItemDescription, { color: colors.mutedForeground }]}>
                    {item.description}
                  </Text>
                )}
              </View>
            )}
            {!collapsed && activeItem === item.id && (
              <View style={[styles.activeIndicator, { backgroundColor: colors.primary }]} />
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        {/* Theme Toggle */}
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.secondary }]}
          onPress={onToggleTheme}
        >
          <Ionicons
            name={isDark ? 'sunny' : 'moon'}
            size={20}
            color={colors.secondaryForeground}
          />
          {!collapsed && (
            <Text style={[styles.actionText, { color: colors.secondaryForeground }]}>
              {isDark ? 'Modo Claro' : 'Modo Oscuro'}
            </Text>
          )}
        </TouchableOpacity>

        {/* Logout */}
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: '#dc262620', borderColor: '#dc262640', borderWidth: 1 }]}
          onPress={onLogout}
        >
          <Ionicons name="log-out" size={20} color="#dc2626" />
          {!collapsed && (
            <Text style={[styles.actionText, { color: '#dc2626' }]}>
              Cerrar Sesión
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sidebar: {
    width: 280,
    height: '100%',
    paddingTop: 50,
    paddingHorizontal: 16,
    paddingBottom: 20,
    ...shadows.lg,
  },
  header: {
    marginBottom: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: typography.sizes.xl,
    fontWeight: '700',
  },
  userName: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    marginBottom: 2,
  },
  userRole: {
    fontSize: typography.sizes.sm,
    textTransform: 'capitalize',
  },
  collapseButton: {
    padding: 8,
  },
  navigation: {
    flex: 1,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 4,
    position: 'relative',
  },
  navItemActive: {
    borderRadius: 12,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  navItemContent: {
    flex: 1,
  },
  navItemTitle: {
    fontSize: typography.sizes.base,
    marginBottom: 2,
  },
  navItemDescription: {
    fontSize: typography.sizes.xs,
  },
  activeIndicator: {
    position: 'absolute',
    right: 0,
    top: '50%',
    width: 3,
    height: 20,
    borderRadius: 2,
    marginTop: -10,
  },
  bottomActions: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 8,
  },
  actionText: {
    marginLeft: 12,
    fontSize: typography.sizes.sm,
    fontWeight: '500',
  },
});

export default ModernSidebar;
