import React from 'react';
import { View, ViewStyle, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { shadows } from '../styles/themes';
import { BlurView } from 'expo-blur';

interface ModernCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  blur?: boolean;
  variant?: 'default' | 'glass' | 'solid';
}

const ModernCard: React.FC<ModernCardProps> = ({ 
  children, 
  style, 
  onPress, 
  blur = false,
  variant = 'default'
}) => {
  const { colors, isDark } = useTheme();

  const getCardStyle = () => {
    const baseStyle = {
      borderRadius: 16,
      padding: 20,
      marginVertical: 8,
    };

    switch (variant) {
      case 'glass':
        return {
          ...baseStyle,
          backgroundColor: isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.2)',
          borderWidth: 1,
          borderColor: isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)',
          ...shadows.md,
        };
      case 'solid':
        return {
          ...baseStyle,
          backgroundColor: colors.card,
          ...shadows.md,
        };
      default:
        return {
          ...baseStyle,
          backgroundColor: isDark ? 'rgba(31, 41, 55, 0.8)' : 'rgba(255, 255, 255, 0.9)',
          borderWidth: 1,
          borderColor: isDark ? 'rgba(55, 65, 81, 0.5)' : 'rgba(229, 231, 235, 0.5)',
          ...shadows.md,
        };
    }
  };

  const cardStyle = getCardStyle();

  if (onPress) {
    return (
      <TouchableOpacity
        style={[cardStyle, style]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        {blur && (
          <BlurView
            intensity={20}
            style={StyleSheet.absoluteFillObject}
            tint={isDark ? 'dark' : 'light'}
          />
        )}
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[cardStyle, style]}>
      {blur && (
        <BlurView
          intensity={20}
          style={StyleSheet.absoluteFillObject}
          tint={isDark ? 'dark' : 'light'}
        />
      )}
      {children}
    </View>
  );
};

export default ModernCard;
