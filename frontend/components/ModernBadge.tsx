import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { typography } from '../styles/themes';

interface ModernBadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'primary';
  size?: 'sm' | 'md' | 'lg';
}

const ModernBadge: React.FC<ModernBadgeProps> = ({ 
  children, 
  variant = 'default',
  size = 'md'
}) => {
  const { colors, isDark } = useTheme();

  const getVariantColors = () => {
    switch (variant) {
      case 'success':
        return {
          backgroundColor: isDark ? '#065f4620' : '#dcfce720',
          textColor: '#16a34a',
          borderColor: isDark ? '#16a34a40' : '#16a34a30',
        };
      case 'warning':
        return {
          backgroundColor: isDark ? '#92400e20' : '#fef3c720',
          textColor: '#d97706',
          borderColor: isDark ? '#d9770640' : '#d9770630',
        };
      case 'error':
        return {
          backgroundColor: isDark ? '#7f1d1d20' : '#fef2f220',
          textColor: '#dc2626',
          borderColor: isDark ? '#dc262640' : '#dc262630',
        };
      case 'info':
        return {
          backgroundColor: isDark ? '#1e3a8a20' : '#dbeafe20',
          textColor: '#2563eb',
          borderColor: isDark ? '#2563eb40' : '#2563eb30',
        };
      case 'primary':
        return {
          backgroundColor: `${colors.primary}20`,
          textColor: colors.primary,
          borderColor: `${colors.primary}40`,
        };
      default:
        return {
          backgroundColor: colors.muted,
          textColor: colors.mutedForeground,
          borderColor: colors.border,
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return {
          paddingHorizontal: 8,
          paddingVertical: 4,
          fontSize: typography.sizes.xs,
        };
      case 'lg':
        return {
          paddingHorizontal: 16,
          paddingVertical: 8,
          fontSize: typography.sizes.base,
        };
      default:
        return {
          paddingHorizontal: 12,
          paddingVertical: 6,
          fontSize: typography.sizes.sm,
        };
    }
  };

  const variantColors = getVariantColors();
  const sizeStyles = getSizeStyles();

  return (
    <View style={[
      styles.badge,
      {
        backgroundColor: variantColors.backgroundColor,
        borderColor: variantColors.borderColor,
        paddingHorizontal: sizeStyles.paddingHorizontal,
        paddingVertical: sizeStyles.paddingVertical,
      }
    ]}>
      <Text style={[
        styles.text,
        {
          color: variantColors.textColor,
          fontSize: sizeStyles.fontSize,
        }
      ]}>
        {children}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: 12,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default ModernBadge;
