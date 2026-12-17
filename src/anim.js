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

// Bouton qui s'enfonce en 3D du côté où on appuie
export function Press3D({ children, style, onPress, depth = 9, scaleTo = 0.95, hapticKind = 'light', ...rest }) {
  const p = useRef(new Animated.Value(0)).current;
  const tx = useRef(new Animated.Value(0)).current;
  const ty = useRef(new Animated.Value(0)).current;
  const size = useRef({ w: 1, h: 1 });

  const { rotateX, rotateY, scale } = useMemo(() => ({
    rotateY: Animated.multiply(tx, p).interpolate({ inputRange: [-1, 1], outputRange: [`-${depth}deg`, `${depth}deg`] }),
    rotateX: Animated.multiply(ty, p).interpolate({ inputRange: [-1, 1], outputRange: [`${depth}deg`, `-${depth}deg`] }),
    scale: p.interpolate({ inputRange: [0, 1], outputRange: [1, scaleTo] }),
  }), [p, tx, ty, depth, scaleTo]);

  const clamp = (n) => Math.max(-1, Math.min(1, n));

  return (
    <AnimatedPressable
      {...rest}
      onLayout={(e) => { size.current = { w: e.nativeEvent.layout.width || 1, h: e.nativeEvent.layout.height || 1 }; }}
      onPressIn={(e) => {
        const { locationX, locationY } = e.nativeEvent;
        tx.setValue(clamp(((locationX ?? size.current.w / 2) / size.current.w - 0.5) * 2));
        ty.setValue(clamp(((locationY ?? size.current.h / 2) / size.current.h - 0.5) * 2));
        Animated.spring(p, { toValue: 1, useNativeDriver: true, speed: 50, bounciness: 0 }).start();
      }}
      onPressOut={() => Animated.spring(p, { toValue: 0, useNativeDriver: true, speed: 12, bounciness: 14 }).start()}
      onPress={(e) => {
        if (hapticKind) haptic(hapticKind);
        if (onPress) onPress(e);
      }}
      style={[style, { transform: [{ perspective: 600 }, { rotateX }, { rotateY }, { scale }] }]}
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
