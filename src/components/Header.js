import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SEANCES, WEEKS } from '../data';
import { useTheme, shade } from '../theme';
import { Press3D, haptic } from '../anim';

const VIEWS = [
  { id: 'log', label: 'Séance' },
  { id: 'prog', label: 'Progression' },
  { id: 'tests', label: 'Tests' },
];

// Pastille de semaine : fait un tour sur elle-même et s'illumine quand elle est choisie
// (retournement simulé en 2D : une rotation 3D est mal dessinée par iOS dans cet en-tête)
function WeekPill({ w, on, onPress }) {
  const t = useTheme();
  const a = useRef(new Animated.Value(on ? 1 : 0)).current;
  const flip = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.spring(a, { toValue: on ? 1 : 0, useNativeDriver: true, speed: 14, bounciness: 14 }).start();
    if (on) {
      flip.setValue(0);
      Animated.timing(flip, { toValue: 1, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    }
  }, [a, flip, on]);
  const scale = a.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.08] });
  // la pastille s'écrase puis se redresse deux fois, comme une pièce qui tourne
  const scaleX = flip.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [1, 0.08, 1, 0.08, 1] });

  return (
    <Pressable onPress={onPress} accessibilityLabel={`Semaine ${w}${w === 6 ? ' (décharge)' : ''}`} accessibilityState={{ selected: on }}>
      <Animated.View style={[styles.weekShadow, on && { shadowColor: t.accent, shadowOpacity: 0.8 }, { transform: [{ scale }, { scaleX }] }]}>
        {on ? (
          <LinearGradient colors={[t.accent2, t.accent]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.week}>
            <Text style={[styles.weekTxt, { color: '#fff' }]}>{w}</Text>
          </LinearGradient>
        ) : (
          <View style={[styles.week, styles.weekOff, { borderColor: t.line, backgroundColor: t.card, borderStyle: w === 6 ? 'dashed' : 'solid' }]}>
            <Text style={[styles.weekTxt, { color: t.mute }]}>{w}</Text>
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
}

export default function Header({ view, setView, week, setWeek, seanceId, setSeanceId, status, onAccount }) {
  const t = useTheme();
  const idx = VIEWS.findIndex((v) => v.id === view);
  const [segW, setSegW] = useState(0);
  const x = useRef(new Animated.Value(idx)).current;

  useEffect(() => {
    Animated.spring(x, { toValue: idx, useNativeDriver: true, speed: 14, bounciness: 9 }).start();
  }, [x, idx]);

  const third = segW / 3;

  return (
    <View style={[styles.wrap, { backgroundColor: t.bg, borderBottomColor: t.line }]}>
      <View style={styles.top}>
        <Text style={[styles.title, { color: t.ink }]}>
          Carnet <Text style={{ color: t.accent }}>muscu</Text>
        </Text>
        <View style={styles.topRight}>
          {status ? (
            <View style={[styles.status, { backgroundColor: t.card, borderColor: t.line }]}>
              <View style={[styles.statusDot, { backgroundColor: t.ok }]} />
              <Text style={[styles.statusTxt, { color: t.mute }]} numberOfLines={1}>{status}</Text>
            </View>
          ) : null}
          {onAccount ? (
            <Press3D
              onPress={onAccount}
              accessibilityRole="button"
              accessibilityLabel="Mon compte"
              style={[styles.logout, { backgroundColor: t.card, borderColor: t.line }]}
            >
              <Text style={[styles.logoutTxt, { color: t.mute }]}>{'⚙\uFE0E'}</Text>
            </Press3D>
          ) : null}
        </View>
      </View>

      {/* Onglets avec un indicateur qui glisse */}
      <View
        style={[styles.seg, { backgroundColor: t.card, borderColor: t.line }]}
        onLayout={(e) => setSegW(e.nativeEvent.layout.width - 10)}
      >
        {segW > 0 ? (
          <Animated.View
            style={[
              styles.segInd,
              { width: third, shadowColor: t.accent },
              { transform: [{ translateX: x.interpolate({ inputRange: [0, 1, 2], outputRange: [0, third, third * 2] }) }] },
            ]}
          >
            <LinearGradient colors={[t.accent2, t.accent]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.segGrad} />
          </Animated.View>
        ) : null}
        {VIEWS.map((v) => (
          <Pressable
            key={v.id}
            onPress={() => { haptic(); setView(v.id); }}
            accessibilityRole="button"
            accessibilityState={{ selected: v.id === view }}
            style={styles.segBtn}
          >
            <Text style={[styles.segTxt, { color: v.id === view ? '#fff' : t.mute }]}>{v.label}</Text>
          </Pressable>
        ))}
      </View>

      {view !== 'tests' && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.weeks}>
          {WEEKS.map((w) => (
            <WeekPill key={w} w={w} on={w === week} onPress={() => { haptic(); setWeek(w); }} />
          ))}
        </ScrollView>
      )}

      {view === 'log' && (
        <View style={styles.grid}>
          {SEANCES.map((s) => {
            const on = s.id === seanceId;
            return (
              <Press3D
                key={s.id}
                onPress={() => setSeanceId(s.id)}
                accessibilityState={{ selected: on }}
                style={[styles.seance, { borderColor: on ? s.color : t.line, backgroundColor: on ? shade(s.color, -0.72) : t.card }]}
              >
                <View style={[styles.dot, { backgroundColor: s.color, shadowColor: s.color }]} />
                <View style={styles.seanceTxtWrap}>
                  <Text style={[styles.seanceTxt, { color: on ? '#fff' : t.ink }]} numberOfLines={1}>{s.name}</Text>
                  <Text style={[styles.tag, { color: on ? s.color : t.mute }]} numberOfLines={1}>{s.tag}</Text>
                </View>
              </Press3D>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 12, borderBottomWidth: 1 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  title: { fontSize: 28, fontWeight: '900', letterSpacing: -0.8 },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  logout: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  logoutTxt: { fontSize: 16, fontWeight: '900' },
  status: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 12, paddingHorizontal: 9, paddingVertical: 4, flexShrink: 1 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  statusTxt: { fontSize: 11, fontWeight: '600' },
  seg: { flexDirection: 'row', marginTop: 12, borderRadius: 16, borderWidth: 1, padding: 4 },
  segInd: { position: 'absolute', top: 4, left: 4, bottom: 4, borderRadius: 12, shadowOpacity: 0.6, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  segGrad: { flex: 1, borderRadius: 12 },
  segBtn: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center' },
  segTxt: { fontWeight: '800', fontSize: 15 },
  weeks: { gap: 8, marginTop: 12, paddingVertical: 4, paddingHorizontal: 2 },
  weekShadow: { borderRadius: 22, shadowOpacity: 0, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  week: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  weekOff: { borderWidth: 1.5 },
  weekTxt: { fontSize: 18, fontWeight: '900' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  seance: {
    width: '32%', flexGrow: 1, minHeight: 52, borderRadius: 14, borderWidth: 1.5,
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 6,
  },
  seanceTxtWrap: { flex: 1, minWidth: 0 },
  dot: { width: 8, height: 8, borderRadius: 4, shadowOpacity: 1, shadowRadius: 4, shadowOffset: { width: 0, height: 0 } },
  seanceTxt: { fontWeight: '800', fontSize: 14 },
  tag: { fontSize: 11, fontWeight: '600', marginTop: 1 },
});
