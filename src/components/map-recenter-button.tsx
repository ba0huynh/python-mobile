import Ionicons from '@expo/vector-icons/Ionicons';
import type { RefObject } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { CameraRef } from '@/components/app-map';
import { Colors, Spacing } from '@/constants/theme';
import type { LngLat } from '@/lib/geo';

export function MapRecenterButton({
  cameraRef,
  coord,
}: {
  cameraRef: RefObject<CameraRef | null>;
  coord: LngLat;
}) {
  return (
    <SafeAreaView edges={['top', 'right']} style={styles.anchor} pointerEvents="box-none">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Về vị trí hiện tại"
        style={styles.button}
        onPress={() => cameraRef.current?.flyTo({ center: coord, zoom: 15, duration: 800 })}>
        <Ionicons name="locate-outline" size={22} color={Colors.text} />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  anchor: { position: 'absolute', top: 0, right: 0, padding: Spacing.lg },
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
});
