import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../data';
import { Enter, Press3D, useLoop } from '../anim';
import { shade } from '../theme';
import Plate3D from './Plate3D';

// Page de couverture : trois disques de fonte qui tournent et flottent en 3D
export default function CoverScreen({ onStart }) {
  const insets = useSafeAreaInsets();
  const glow = useLoop(1600, true, Easing.inOut(Easing.sin));
  const intro = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(intro, { toValue: 1, useNativeDriver: true, speed: 3, bounciness: 8 }).start();
  }, [intro]);

  const artStyle = {
    opacity: intro.interpolate({ inputRange: [0, 0.5], outputRange: [0, 1], extrapolate: 'clamp' }),
    transform: [
      { perspective: 1000 },
      { rotateX: intro.interpolate({ inputRange: [0, 1], outputRange: ['50deg', '0deg'] }) },
      { scale: intro.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) },
    ],
  };

  return (
    <LinearGradient colors={['#0a0c11', '#140c12', '#0a0c11']} style={[styles.wrap, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 20 }]}>
      <View style={[styles.blob, { backgroundColor: COLORS.red, top: 40, left: -80 }]} />
      <View style={[styles.blob, { backgroundColor: COLORS.blue, top: 260, right: -110 }]} />

      <Animated.View style={[styles.art, artStyle]}>
        <Plate3D size={220} color={COLORS.red} duration={7000} float={14} style={{ left: -24, top: 0 }} />
        <Plate3D size={170} color={COLORS.blue} duration={9500} float={18} tilt="10deg" style={{ right: -14, top: 120 }} />
        <Plate3D size={130} color={COLORS.yellow} duration={5800} float={10} tilt="-24deg" style={{ left: 80, top: 230 }} />
      </Animated.View>

      <View>
        <Enter delay={250}>
          <View style={styles.pills}>
            {[['Push', COLORS.red], ['Pull', COLORS.blue], ['Jambes', COLORS.yellow]].map(([label, c]) => (
              <View key={label} style={[styles.pill, { borderColor: c }]}>
                <View style={[styles.dot, { backgroundColor: c }]} />
                <Text style={styles.pillTxt}>{label}</Text>
              </View>
            ))}
            <Text style={styles.weeks}>8 semaines</Text>
          </View>
        </Enter>
        <Enter delay={380}>
          <Text style={styles.title}>CARNET</Text>
          <Text style={[styles.title, styles.title2]}>MUSCU.</Text>
        </Enter>
        <Enter delay={520}>
          <Text style={styles.sub}>Note tes séries, suis tes charges semaine après semaine et garde le rythme de tes repos.</Text>
        </Enter>

        <Enter delay={680}>
          <Animated.View style={[styles.glow, { opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.9] }) }]} />
          <Press3D onPress={onStart} hapticKind="medium" accessibilityRole="button" style={styles.btnWrap}>
            <LinearGradient colors={[COLORS.red, shade(COLORS.red, -0.35)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.btn}>
              <Text style={styles.btnTxt}>Commencer</Text>
              <Text style={styles.arrow}>→</Text>
            </LinearGradient>
          </Press3D>
        </Enter>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 24, justifyContent: 'space-between' },
  blob: { position: 'absolute', width: 260, height: 260, borderRadius: 130, opacity: 0.14 },
  art: { height: 370 },
  pills: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  pillTxt: { color: '#eef0f3', fontSize: 12, fontWeight: '700' },
  weeks: { color: '#8a93a6', fontSize: 12, fontWeight: '700', marginLeft: 4 },
  title: { color: '#f3f5f9', fontSize: 62, fontWeight: '900', lineHeight: 62, letterSpacing: -2, marginTop: 14 },
  title2: { marginTop: 0, color: COLORS.red },
  sub: { color: '#b9bfca', fontSize: 16, lineHeight: 23, marginTop: 12, maxWidth: 340 },
  glow: {
    position: 'absolute', left: 20, right: 20, top: 34, height: 50, borderRadius: 25, backgroundColor: COLORS.red,
    shadowColor: COLORS.red, shadowOpacity: 1, shadowRadius: 28, shadowOffset: { width: 0, height: 8 },
  },
  btnWrap: { marginTop: 26, borderRadius: 18 },
  btn: { minHeight: 60, borderRadius: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  btnTxt: { color: '#fff', fontSize: 19, fontWeight: '900', letterSpacing: 0.3 },
  arrow: { color: '#fff', fontSize: 22, fontWeight: '900' },
});
