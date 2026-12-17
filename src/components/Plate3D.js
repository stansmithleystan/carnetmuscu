import React from 'react';
import { Animated, Easing, View, StyleSheet } from 'react-native';
import { useLoop } from '../anim';
import { shade } from '../theme';

// Disque de fonte qui pivote en 3D d'un côté à l'autre.
// L'épaisseur vient de plusieurs couches empilées qui s'écartent quand le disque est vu de biais.
const SWING = 68; // degrés de chaque côté
const STEPS = 8;
const INPUT = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);
const ANGLES = INPUT.map((v) => -SWING + 2 * SWING * v);
const SIN = ANGLES.map((a) => Math.sin((a * Math.PI) / 180));
const COS = ANGLES.map((a) => Math.cos((a * Math.PI) / 180));

export default function Plate3D({ size, color, duration = 8000, tilt = '-14deg', layers = 7, float = 0, style }) {
  const spin = useLoop(duration / 2, true, Easing.inOut(Easing.sin));
  const bob = useLoop(2600 + duration / 4, true, Easing.inOut(Easing.sin));
  // Rotation simulée en 2D (écrasement + décalage des couches) : l'ordre des couches reste fixe,
  // la face reste donc toujours devant, ce que la vraie 3D d'iOS ne garantit pas.
  const scaleX = spin.interpolate({ inputRange: INPUT, outputRange: COS });
  const translateY = bob.interpolate({ inputRange: [0, 1], outputRange: [0, -float] });
  const depth = size * 0.11;
  const edge = shade(color, -0.5);
  const hub = size * 0.2;

  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: size, height: size, transform: [{ translateY }] }, style]}>
      {Array.from({ length: layers }).map((_, k) => {
        const front = k === layers - 1;
        const d = ((layers - 1 - k) / (layers - 1)) * depth;
        const translateX = spin.interpolate({ inputRange: INPUT, outputRange: SIN.map((s) => s * d) });
        return (
          <Animated.View
            key={k}
            style={[
              StyleSheet.absoluteFill,
              styles.disc,
              {
                borderRadius: size / 2,
                backgroundColor: front ? color : shade(edge, (k / layers) * 0.3),
                transform: [{ rotate: tilt }, { translateX }, { scaleX }],
              },
            ]}
          >
            {front ? (
              <>
                <View style={[styles.ring, { width: size * 0.74, height: size * 0.74, borderRadius: size * 0.37 }]} />
                <View style={[styles.ring, { width: size * 0.46, height: size * 0.46, borderRadius: size * 0.23, opacity: 0.6 }]} />
                <View style={[styles.shine, { width: size * 0.5, height: size * 0.22, borderRadius: size * 0.2, top: size * 0.12, left: size * 0.16 }]} />
                <View style={[styles.hub, { width: hub, height: hub, borderRadius: hub / 2 }]}>
                  <View style={{ width: hub * 0.45, height: hub * 0.45, borderRadius: hub, backgroundColor: '#07090d' }} />
                </View>
              </>
            ) : null}
          </Animated.View>
        );
      })}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  disc: { alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', borderWidth: 3, borderColor: 'rgba(0,0,0,0.22)' },
  shine: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.16)', transform: [{ rotate: '-20deg' }] },
  hub: { backgroundColor: '#c9ccd2', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#8d929b' },
});
