import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SEANCES, WEEKS } from '../data';
import { useTheme } from '../theme';

const VIEWS = [
  { id: 'log', label: 'Séance' },
  { id: 'prog', label: 'Progression' },
  { id: 'tests', label: 'Tests' },
];

export default function Header({ view, setView, week, setWeek, seanceId, setSeanceId }) {
  const t = useTheme();

  return (
    <View style={[styles.wrap, { backgroundColor: t.bg, borderBottomColor: t.line }]}>
      <Text style={[styles.title, { color: t.ink }]}>Carnet muscu</Text>

      <View style={styles.row}>
        {VIEWS.map((v) => {
          const on = v.id === view;
          return (
            <Pressable
              key={v.id}
              onPress={() => setView(v.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              style={[styles.viewBtn, { backgroundColor: on ? t.ink : t.card, borderColor: on ? t.ink : t.line }]}
            >
              <Text style={[styles.viewTxt, { color: on ? t.bg : t.ink }]}>{v.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {view !== 'tests' && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.weeks}>
          {WEEKS.map((w) => {
            const on = w === week;
            return (
              <Pressable
                key={w}
                onPress={() => setWeek(w)}
                accessibilityLabel={`Semaine ${w}${w === 6 ? ' (décharge)' : ''}`}
                style={[
                  styles.week,
                  { borderColor: on ? t.accent : t.line, backgroundColor: on ? t.accent : t.card, borderStyle: w === 6 ? 'dashed' : 'solid' },
                ]}
              >
                <Text style={[styles.weekTxt, { color: on ? '#fff' : t.ink }]}>{w}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {view === 'log' && (
        <View style={styles.grid}>
          {SEANCES.map((s) => {
            const on = s.id === seanceId;
            return (
              <Pressable
                key={s.id}
                onPress={() => setSeanceId(s.id)}
                style={[styles.seance, { backgroundColor: t.card, borderColor: on ? t.ink : t.line, borderWidth: on ? 2 : 1 }]}
              >
                <View style={[styles.dot, { backgroundColor: s.color }]} />
                <Text style={[styles.seanceTxt, { color: t.ink }]}>{s.name}</Text>
                <Text style={[styles.tag, { color: t.mute }]}>{s.tag}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10, borderBottomWidth: 1 },
  title: { fontSize: 30, fontWeight: '800', letterSpacing: -0.5 },
  row: { flexDirection: 'row', gap: 6, marginTop: 10 },
  viewBtn: { flex: 1, minHeight: 40, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  viewTxt: { fontWeight: '600', fontSize: 15 },
  weeks: { gap: 6, marginTop: 10, paddingRight: 8 },
  week: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  weekTxt: { fontSize: 18, fontWeight: '800' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  seance: {
    width: '32%', flexGrow: 1, minHeight: 44, borderRadius: 10,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, paddingHorizontal: 4,
  },
  dot: { width: 9, height: 9, borderRadius: 5 },
  seanceTxt: { fontWeight: '600', fontSize: 14 },
  tag: { fontSize: 12 },
});
