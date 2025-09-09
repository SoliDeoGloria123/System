import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export interface ResponsiveBreakpoints {
  isSmallPhone: boolean;
  isMediumPhone: boolean;
  isLargePhone: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  width: number;
  height: number;
}

export interface ResponsiveConfig {
  // Sidebar dimensions
  sidebarWidth: {
    collapsed: number;
    expanded: number;
  };
  // Content padding
  contentPadding: number;
  // Grid layout
  gridColumns: number;
  // Card spacing
  cardSpacing: number;
  // Typography
  headerSize: number;
  subtitleSize: number;
  bodySize: number;
  // Heights
  headerHeight: number;
  buttonHeight: number;
  inputHeight: number;
}

// Device type detection
export const getBreakpoints = (): ResponsiveBreakpoints => ({
  isSmallPhone: width < 375,
  isMediumPhone: width >= 375 && width < 414,
  isLargePhone: width >= 414 && width < 768,
  isTablet: width >= 768 && width < 1024,
  isDesktop: width >= 1024,
  width,
  height,
});

// Get responsive configuration based on current screen size
export const getResponsiveConfig = (): ResponsiveConfig => {
  const { isSmallPhone, isMediumPhone, isLargePhone, isTablet, isDesktop } = getBreakpoints();

  return {
    // Sidebar dimensions
    sidebarWidth: {
      collapsed: isDesktop ? 80 : 70,
      expanded: isDesktop ? 320 : isTablet ? 280 : width * 0.75,
    },
    
    // Content padding
    contentPadding: isDesktop ? 32 : isTablet ? 24 : 16,
    
    // Grid layout
    gridColumns: isDesktop ? 4 : isTablet ? 3 : isLargePhone ? 2 : 1,
    
    // Card spacing
    cardSpacing: isDesktop ? 24 : isTablet ? 20 : 16,
    
    // Typography
    headerSize: isDesktop ? 32 : isTablet ? 28 : isSmallPhone ? 20 : 24,
    subtitleSize: isDesktop ? 18 : isTablet ? 16 : 14,
    bodySize: isDesktop ? 16 : isTablet ? 15 : isSmallPhone ? 13 : 14,
    
    // Heights
    headerHeight: isDesktop ? 80 : isTablet ? 70 : 60,
    buttonHeight: isDesktop ? 56 : isTablet ? 52 : 48,
    inputHeight: isDesktop ? 56 : isTablet ? 52 : 48,
  };
};

// Responsive spacing utility
export const getResponsiveSpacing = () => {
  const { isSmallPhone, isTablet, isDesktop } = getBreakpoints();
  
  return {
    xs: isDesktop ? 4 : 3,
    sm: isDesktop ? 8 : isTablet ? 6 : 4,
    md: isDesktop ? 16 : isTablet ? 12 : 8,
    lg: isDesktop ? 24 : isTablet ? 20 : 16,
    xl: isDesktop ? 32 : isTablet ? 28 : 20,
    xxl: isDesktop ? 48 : isTablet ? 40 : 24,
  };
};

// Calculate responsive width for grid items
export const getResponsiveWidth = (columns: number, gap: number = 0): string => {
  if (columns === 1) return '100%';
  
  const gapTotal = gap * (columns - 1);
  const widthPercentage = (100 - gapTotal) / columns;
  
  return `${widthPercentage}%`;
};

// Responsive font scaling
export const getResponsiveFontSize = (baseSize: number): number => {
  const { isSmallPhone, isDesktop, isTablet } = getBreakpoints();
  
  if (isDesktop) return baseSize * 1.125;
  if (isTablet) return baseSize * 1.0625;
  if (isSmallPhone) return baseSize * 0.875;
  
  return baseSize;
};

// Device orientation
export const isLandscape = () => width > height;
export const isPortrait = () => height > width;

// Safe area calculations (basic estimation)
export const getSafeAreaInsets = () => {
  const { isSmallPhone } = getBreakpoints();
  
  return {
    top: isSmallPhone ? 20 : 24,
    bottom: isSmallPhone ? 20 : 24,
    left: 0,
    right: 0,
  };
};

export default {
  getBreakpoints,
  getResponsiveConfig,
  getResponsiveSpacing,
  getResponsiveWidth,
  getResponsiveFontSize,
  isLandscape,
  isPortrait,
  getSafeAreaInsets,
};
