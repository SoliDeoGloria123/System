// Themes and Design System
export const themes = {
  dark: {
    background: '#111827',
    foreground: '#f9fafb',
    card: '#1f2937',
    cardForeground: '#f9fafb',
    primary: '#1b62fc',
    primaryForeground: '#f9fafb',
    secondary: '#374151',
    secondaryForeground: '#f3f4f6',
    accent: '#4b5563',
    accentForeground: '#f9fafb',
    muted: '#374151',
    mutedForeground: '#9ca3af',
    border: '#374151',
    input: '#374151',
    ring: '#1b62fc',
  },
  light: {
    background: '#f9fafb',
    foreground: '#4b5563',
    card: '#ffffff',
    cardForeground: '#1f2937',
    primary: '#1b62fc',
    primaryForeground: '#f9fafb',
    secondary: '#f3f4f6',
    secondaryForeground: '#1f2937',
    accent: '#f3f4f6',
    accentForeground: '#1f2937',
    muted: '#f3f4f6',
    mutedForeground: '#6b7280',
    border: '#e5e7eb',
    input: '#e5e7eb',
    ring: '#1b62fc',
  }
};

// Typography system
export const typography = {
  fonts: {
    primary: 'System', // Will use system default for React Native
    secondary: 'System', // Will use system default for React Native
  },
  sizes: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
    '6xl': 60,
  }
};

// Spacing system
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
};

// Shadow system
export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 5,
  },
};
