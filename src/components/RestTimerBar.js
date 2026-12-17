import React, { useEffect, useRef } from 'react';
import { Animated, View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatRest } from '../data';
import { useTheme, shade } from '../theme';
import { Press3D } from '../anim';

// Minuteur flottant : arrive en basculant depuis le bas, la barre se vide en douceur
export default function RestTimerBar({ timer, remaining, addTime, stop }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const enter = useRef(new Animated.Value(0)).current;
  const prog = useRef(new Animated.Value(1)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const active = !!timer;
  const done = active && remaining === 0;

  useEffect(() => {
    if (!active) return;
    enter.setValue(0);
    Animated.spring(enter, { toValue: 1, useNativeDriver: true, speed: 9, bounciness: 9 }).start();
  }, [active, enter]);

  useEffect(() => {
    if (!active) return;
    Animated.timing(prog, { toValue: remaining / timer.total, duration: 300, useNativeDriver: false }).start();
  }, [active, remaining, timer, prog]);

  useEffect(() => {
    if (!done) { pulse.setValue(0); return undefined; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 450, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 450, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [done, pulse]);

  if (!active) return null;

  const wrapStyle = {
    bottom: insets.bottom + 8,
    opacity: enter.interpolate({ inputRange: [0, 0.4], outputRange: [0, 1], extrapolate: 'clamp' }),
    transform: [
      { perspective: 800 },
      { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [140, 0] }) },
      { rotateX: enter.interpolate({ inputRange: [0, 1], outputRange: ['75deg', '0deg'] }) },
    ],
  };

  return (
    <Animated.View style={[styles.wrap, { shadowColor: done ? t.accent : '#000' }, wrapStyle]} accessibilityLiveRegion="polite">
      <LinearGradient
        colors={done ? [t.accent2, t.accent, shade(t.accent, -0.4)] : ['#222a3b', '#141922']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.card, { borderColor: done ? 'rgba(255,255,255,0.25)' : t.line }]}
      >
        <View style={styles.track}>
          <Animated.View style={[styles.bar, { width: prog.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}>
            <LinearGradient colors={[t.accent, t.accent2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1 }} />
          </Animated.View>
        </View>
        <View style={styles.row}>
          <Animated.Text
            style={[styles.time, { color: '#fff', transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] }) }] }]}
          >
            {formatRest(remaining)}
          </Animated.Text>
          <Text style={styles.label} numberOfLines={2}>
            {done ? "C'est reparti !" : `Repos · ${timer.label}`}
          </Text>
          <Press3D onPress={() => addTime(15)} style={styles.btn}>
            <Text style={styles.btnTxt}>+15 s</Text>
          </Press3D>
          <Press3D onPress={stop} style={[styles.btn, styles.btnOk]}>
            <Text style={[styles.btnTxt, { color: done ? t.accent : '#0a0c11' }]}>OK</Text>
          </Press3D>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 12, right: 12, shadowOpacity: 0.6, shadowRadius: 24, shadowOffset: { width: 0, height: 10 }, elevation: 14 },
  card: { borderRadius: 24, borderWidth: 1, overflow: 'hidden', paddingBottom: 14 },
  track: { height: 5, backgroundColor: 'rgba(255,255,255,0.08)' },
  bar: { height: '100%' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingTop: 12 },
  time: { fontSize: 36, fontWeight: '900', minWidth: 86, fontVariant: ['tabular-nums'], letterSpacing: -1 },
  label: { flex: 1, fontSize: 13, color: 'rgba(255,255,255,0.85)', fontWeight: '600' },
  btn: { minHeight: 44, paddingHorizontal: 13, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.12)', justifyContent: 'center' },
  btnOk: { backgroundColor: '#fff' },
  btnTxt: { fontWeight: '900', color: '#fff' },
});
