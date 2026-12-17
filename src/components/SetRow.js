import React, { useEffect, useRef, useState } from 'react';
import { Animated, View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme';
import { haptic } from '../anim';

// Une série : kg, reps, case « faite » qui se retourne en 3D. prev = [kg, reps] de la semaine précédente.
export default function SetRow({ label, value, prev, prevWeek, color, onChange, onToggle }) {
  const t = useTheme();
  const [kg = '', reps = '', done = false] = value || [];
  const hasPrev = prev && (prev[0] || prev[1]);
  const [focus, setFocus] = useState(null);
  const flip = useRef(new Animated.Value(done ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(flip, { toValue: done ? 1 : 0, useNativeDriver: true, speed: 9, bounciness: 10 }).start();
  }, [flip, done]);

  const scale = flip.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.18, 1], extrapolate: 'clamp' });
  const front = flip.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const back = flip.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });

  const field = (i) => [
    styles.input,
    { borderColor: focus === i ? color : t.line, backgroundColor: t.field, color: t.ink },
    focus === i && { shadowColor: color, shadowOpacity: 0.6, shadowRadius: 8, shadowOffset: { width: 0, height: 0 } },
  ];

  return (
    <View style={[styles.wrap, done && { backgroundColor: 'rgba(34,214,122,0.07)' }]}>
      <View style={styles.row}>
        <Text style={[styles.num, { color: done ? t.ok : t.mute }, label === '+1' && styles.extra]}>{label}</Text>

        {[['kg', kg, 'decimal-pad', 'kilos'], ['reps', reps, 'number-pad', 'répétitions']].map(([lab, val, kb, a11y], i) => (
          <View key={lab} style={styles.field}>
            <Text style={[styles.lab, { color: focus === i ? color : t.mute }]}>{lab}</Text>
            <TextInput
              style={field(i)}
              value={val}
              onChangeText={(v) => onChange(i, v)}
              onFocus={() => setFocus(i)}
              onBlur={() => setFocus(null)}
              placeholder={prev && prev[i] ? String(prev[i]) : ''}
              placeholderTextColor={t.mute + '77'}
              keyboardType={kb}
              returnKeyType="done"
              accessibilityLabel={`Série ${label}, ${a11y}`}
            />
          </View>
        ))}

        <Pressable
          onPress={() => { haptic(done ? 'light' : 'success'); onToggle(); }}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: !!done }}
          accessibilityLabel={`Série ${label} faite`}
          style={styles.check}
        >
          <Animated.View style={[styles.check, { transform: [{ scale }] }]}>
            <Animated.View style={[styles.face, { borderColor: t.line, backgroundColor: t.field, transform: [{ perspective: 400 }, { rotateY: front }] }]}>
              <Text style={[styles.checkTxt, { color: t.line }]}>✓</Text>
            </Animated.View>
            <Animated.View style={[styles.face, styles.faceOn, { shadowColor: t.ok, transform: [{ perspective: 400 }, { rotateY: back }] }]}>
              <LinearGradient colors={['#4cf09a', '#13a75c']} style={styles.faceGrad}>
                <Text style={[styles.checkTxt, { color: '#fff' }]}>✓</Text>
              </LinearGradient>
            </Animated.View>
          </Animated.View>
        </Pressable>
      </View>

      {hasPrev ? (
        <Text style={[styles.prev, { color: t.mute }]}>
          sem. {prevWeek} : {prev[0] || '–'} kg × {prev[1] || '–'}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingVertical: 5, paddingHorizontal: 4, borderRadius: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  num: { width: 28, textAlign: 'center', fontSize: 18, fontWeight: '900' },
  extra: { fontSize: 14 },
  field: { flex: 1, position: 'relative' },
  lab: { position: 'absolute', top: 4, left: 0, right: 0, textAlign: 'center', fontSize: 10, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase', zIndex: 1 },
  input: {
    minHeight: 52, borderRadius: 14, borderWidth: 1.5, paddingTop: 16, paddingBottom: 4,
    fontSize: 19, fontWeight: '800', textAlign: 'center',
  },
  check: { width: 52, height: 52 },
  face: {
    position: 'absolute', top: 0, left: 0, width: 52, height: 52, borderRadius: 14, borderWidth: 1.5,
    alignItems: 'center', justifyContent: 'center', backfaceVisibility: 'hidden',
  },
  faceOn: { borderWidth: 0, shadowOpacity: 0.7, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  faceGrad: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  checkTxt: { fontSize: 24, fontWeight: '900' },
  prev: { fontSize: 11, textAlign: 'center', marginTop: 3, marginLeft: 36, marginRight: 60 },
});
