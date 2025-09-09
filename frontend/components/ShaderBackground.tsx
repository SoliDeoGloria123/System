import React, { useEffect, useRef } from 'react';
import { View, Animated, Dimensions, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../contexts/ThemeContext';

const { width, height } = Dimensions.get('window');

const ShaderBackground: React.FC = () => {
  const { isDark, colors } = useTheme();
  const animationValue1 = useRef(new Animated.Value(0)).current;
  const animationValue2 = useRef(new Animated.Value(0)).current;
  const animationValue3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation1 = Animated.loop(
      Animated.timing(animationValue1, {
        toValue: 1,
        duration: 8000,
        useNativeDriver: true,
      })
    );

    const animation2 = Animated.loop(
      Animated.timing(animationValue2, {
        toValue: 1,
        duration: 12000,
        useNativeDriver: true,
      })
    );

    const animation3 = Animated.loop(
      Animated.timing(animationValue3, {
        toValue: 1,
        duration: 15000,
        useNativeDriver: true,
      })
    );

    animation1.start();
    animation2.start();
    animation3.start();

    return () => {
      animation1.stop();
      animation2.stop();
      animation3.stop();
    };
  }, []);

  const translateX1 = animationValue1.interpolate({
    inputRange: [0, 1],
    outputRange: [-width * 0.5, width * 0.5],
  });

  const translateY1 = animationValue1.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [-height * 0.3, height * 0.3, -height * 0.3],
  });

  const translateX2 = animationValue2.interpolate({
    inputRange: [0, 1],
    outputRange: [width * 0.3, -width * 0.3],
  });

  const translateY2 = animationValue2.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [height * 0.2, -height * 0.4, height * 0.2],
  });

  const translateX3 = animationValue3.interpolate({
    inputRange: [0, 1],
    outputRange: [-width * 0.2, width * 0.4],
  });

  const translateY3 = animationValue3.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [height * 0.4, -height * 0.2, height * 0.4],
  });

  const baseColors = isDark 
    ? ['#1b62fc15', '#9333ea15', '#06b6d415'] as const
    : ['#1b62fc08', '#9333ea08', '#06b6d408'] as const;

  const gradientColors1 = isDark
    ? ['#1b62fc20', 'transparent', '#9333ea20'] as const
    : ['#1b62fc10', 'transparent', '#9333ea10'] as const;

  const gradientColors2 = isDark
    ? ['#06b6d420', 'transparent', '#f59e0b20'] as const
    : ['#06b6d410', 'transparent', '#f59e0b10'] as const;

  const gradientColors3 = isDark
    ? ['#ec489920', 'transparent', '#8b5cf620'] as const
    : ['#ec489910', 'transparent', '#8b5cf610'] as const;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Base gradient */}
      <LinearGradient
        colors={baseColors}
        style={StyleSheet.absoluteFillObject}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Animated gradient blobs */}
      <Animated.View
        style={[
          styles.gradientBlob,
          {
            transform: [
              { translateX: translateX1 },
              { translateY: translateY1 },
            ],
          },
        ]}
      >
        <LinearGradient
          colors={gradientColors1}
          style={styles.blob}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.gradientBlob,
          {
            transform: [
              { translateX: translateX2 },
              { translateY: translateY2 },
            ],
          },
        ]}
      >
        <LinearGradient
          colors={gradientColors2}
          style={styles.blob}
          start={{ x: 1, y: 0 }}
          end={{ x: 0, y: 1 }}
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.gradientBlob,
          {
            transform: [
              { translateX: translateX3 },
              { translateY: translateY3 },
            ],
          },
        ]}
      >
        <LinearGradient
          colors={gradientColors3}
          style={styles.blob}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
  },
  gradientBlob: {
    position: 'absolute',
    width: width * 1.5,
    height: height * 1.5,
  },
  blob: {
    flex: 1,
    borderRadius: width,
  },
});

export default ShaderBackground;
