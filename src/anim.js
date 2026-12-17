import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

// Petite vibration au toucher
export function haptic(kind = 'light') {
  try {
    if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else if (kind === 'medium') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    else Haptics.selectionAsync();
  } catch (e) {
    // pas de vibration disponible : rien à faire
  }
}

// Valeur qui boucle de 0 à 1 (ou fait l'aller-retour si pingPong)
export function useLoop(duration, pingPong = false, easing = Easing.linear) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const go = (to) => Animated.timing(v, { toValue: to, duration, easing, useNativeDriver: true });
    const anim = Animated.loop(pingPong ? Animated.sequence([go(1), go(0)]) : go(1));
    anim.start();
    return () => anim.stop();
  }, [v, duration, pingPong, easing]);
  return v;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Bouton qui s'enfonce du côté où on appuie.
// Effet de relief en 2D (réduction + léger biais) : une vraie rotation 3D (rotateX / rotateY)
// faisait apparaître sur iOS un grand triangle sombre par-dessus les boutons voisins.
export function Press3D({ children, style, onPress, depth = 9, scaleTo = 0.95, hapticKind = 'light', ...rest }) {
  const kx = useRef(new Animated.Value(0)).current;
  const ky = useRef(new Animated.Value(0)).current;
  const s = useRef(new Animated.Value(1)).current;
  const size = useRef({ w: 1, h: 1 });
  const tilt = depth / 4; // degrés de biais au maximum

  const { skewX, skewY } = useMemo(() => ({
    skewX: kx.interpolate({ inputRange: [-1, 1], outputRange: [`${-tilt}deg`, `${tilt}deg`] }),
    skewY: ky.interpolate({ inputRange: [-1, 1], outputRange: [`${-tilt}deg`, `${tilt}deg`] }),
  }), [kx, ky, tilt]);

  const clamp = (n) => Math.max(-1, Math.min(1, n));
  const to = (x, y, scale, spring) => Animated.parallel([
    Animated.spring(kx, { toValue: x, useNativeDriver: true, ...spring }),
    Animated.spring(ky, { toValue: y, useNativeDriver: true, ...spring }),
    Animated.spring(s, { toValue: scale, useNativeDriver: true, ...spring }),
  ]).start();

  return (
    <AnimatedPressable
      {...rest}
      onLayout={(e) => { size.current = { w: e.nativeEvent.layout.width || 1, h: e.nativeEvent.layout.height || 1 }; }}
      onPressIn={(e) => {
        const { locationX, locationY } = e.nativeEvent;
        const x = clamp(((locationX ?? size.current.w / 2) / size.current.w - 0.5) * 2);
        const y = clamp(((locationY ?? size.current.h / 2) / size.current.h - 0.5) * 2);
        to(-y, x, scaleTo, { speed: 50, bounciness: 0 });
      }}
      onPressOut={() => to(0, 0, 1, { speed: 12, bounciness: 14 })}
      onPress={(e) => {
        if (hapticKind) haptic(hapticKind);
        if (onPress) onPress(e);
      }}
      style={[style, { transform: [{ scale: s }, { skewX }, { skewY }] }]}
    >
      {children}
    </AnimatedPressable>
  );
}

// Apparition en 3D : la carte bascule vers l'avant (card) ou tourne comme une page (page)
export function Enter({ children, delay = 0, style, variant = 'card' }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(a, { toValue: 1, delay, useNativeDriver: true, speed: 7, bounciness: 7 }).start();
  }, [a, delay]);

  const opacity = a.interpolate({ inputRange: [0, 0.6], outputRange: [0, 1], extrapolate: 'clamp' });
  const transform = variant === 'page'
    ? [
      { perspective: 1000 },
      { translateX: a.interpolate({ inputRange: [0, 1], outputRange: [60, 0] }) },
      { rotateY: a.interpolate({ inputRange: [0, 1], outputRange: ['-28deg', '0deg'] }) },
    ]
    : [
      { perspective: 900 },
      { translateY: a.interpolate({ inputRange: [0, 1], outputRange: [46, 0] }) },
      { rotateX: a.interpolate({ inputRange: [0, 1], outputRange: ['-38deg', '0deg'] }) },
      { scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) },
    ];

  return <Animated.View style={[style, { opacity, transform }]}>{children}</Animated.View>;
}

// Barre de progression qui se remplit avec un ressort
export function GrowBar({ value, colors, height = 8, delay = 0, track = 'rgba(255,255,255,0.16)', style }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(a, { toValue: value, delay, useNativeDriver: false, speed: 6, bounciness: 7 }).start();
  }, [a, value, delay]);
  const width = a.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'], extrapolate: 'clamp' });

  return (
    <View style={[{ height, borderRadius: height / 2, backgroundColor: track, overflow: 'hidden' }, style]}>
      <Animated.View style={{ width, height: '100%', borderRadius: height / 2, overflow: 'hidden' }}>
        <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1 }} />
      </Animated.View>
    </View>
  );
}
