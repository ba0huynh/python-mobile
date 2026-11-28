import { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, Image, Platform, StyleSheet, Text, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

const splashIcon = require('../../assets/images/splash-icon.png');

/** Full-screen branded loading screen displayed during app/auth initialization. */
export function LoadingScreen() {
  const [scale] = useState(() => new Animated.Value(0.95));

  useEffect(() => {
    const useNativeDriver = Platform.OS !== 'web';
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.05,
          duration: 750,
          useNativeDriver,
        }),
        Animated.timing(scale, {
          toValue: 0.95,
          duration: 750,
          useNativeDriver,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [scale]);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.logoWrap, { transform: [{ scale }] }]}>
        <Image source={splashIcon} style={styles.logo} resizeMode="contain" />
      </Animated.View>
      <Text style={styles.brand}>GoXe</Text>
      <View style={styles.loaderRow}>
        <ActivityIndicator size="small" color="rgba(255,255,255,0.9)" />
        <Text style={styles.subtitle}>Đang tải...</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  logoWrap: {
    width: 112,
    height: 112,
    borderRadius: 28,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 84,
    height: 84,
  },
  brand: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 0.5,
  },
  loaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.85)',
  },
});
