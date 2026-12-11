import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SEANCES, WEEKS, sessionKey, toNumber } from '../data';
import { useTheme } from '../theme';

// Meilleure série d'une semaine : la plus lourde, puis le plus de reps
function bestSet(session, exIndex) {
  let best = null;
  const sets = (session && session.sets[exIndex]) || [];
  sets.forEach((v) => {
    if (!v) return;
    const kg = toNumber(v[0]);
    const reps = toNumber(v[1]);
    if (kg == null && reps == null) return;
    if (!best || (kg || 0) > (best.kg || 0) || ((kg || 0) === (best.kg || 0) && (reps || 0) > (best.reps || 0))) {
      best = { kg, reps };
    }
  });
  return best;
}

const fr = (n) => String(Math.round(n * 10) / 10).replace('.', ',');

export default function ProgressView({ data }) {
  const t = useTheme();
  const [seanceId, setSeanceId] = useState('PA');
  const [exIndex, setExIndex] = useState(0);
  const seance = SEANCES.find((s) => s.id === seanceId);

  const rows = WEEKS.map((w) => ({ w, best: bestSet(data.sessions[sessionKey(seanceId, w)], exIndex) }));
  const max = Math.max(1, ...rows.map((r) => (r.best && r.best.kg) || 0));
  const withKg = rows.filter((r) => r.best && r.best.kg);
  const gain = withKg.length > 1 ? withKg[withKg.length - 1].best.kg - withKg[0].best.kg : null;

  return (
    <View>
      <View style={[styles.phase, { backgroundColor: t.ink }]}>
        <Text style={[styles.phaseTitle, { color: t.bg }]}>Progression</Text>
        <Text style={[styles.phaseTxt, { color: t.bg }]}>Meilleure série de chaque semaine</Text>
      </View>

      <Text style={[styles.label, { color: t.mute }]}>Séance</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {SEANCES.map((s) => {
          const on = s.id === seanceId;
          return (
            <Pressable
              key={s.id}
              onPress={() => { setSeanceId(s.id); setExIndex(0); }}
              style={[styles.chip, { backgroundColor: on ? s.color : t.card, borderColor: on ? s.color : t.line }]}
            >
              <Text style={{ color: on ? '#fff' : t.ink, fontWeight: '600' }}>{s.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={[styles.label, { color: t.mute }]}>Exercice</Text>
      <View style={styles.exList}>
        {seance.exercises.map((ex, i) => {
          const on = i === exIndex;
          return (
            <Pressable
              key={ex[0]}
              onPress={() => setExIndex(i)}
              style={[styles.exChip, { backgroundColor: on ? t.ink : t.card, borderColor: on ? t.ink : t.line }]}
            >
              <Text style={{ color: on ? t.bg : t.ink, fontSize: 14 }}>{ex[0]}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.card, { backgroundColor: t.card, borderColor: t.line }]}>
        {gain != null ? (
          <Text style={[styles.gainTxt, { color: t.mute }]}>
            <Text style={[styles.gain, { color: t.ok }]}>{gain > 0 ? '+' : ''}{fr(gain)} kg</Text> depuis la semaine {withKg[0].w}
          </Text>
        ) : (
          <Text style={[styles.gainTxt, { color: t.mute }]}>Note au moins deux semaines pour voir ta progression.</Text>
        )}
        {rows.map((r) => (
          <View key={r.w} style={styles.barRow}>
            <Text style={[styles.week, { color: t.mute }]}>S{r.w}</Text>
            <View style={[styles.track, { backgroundColor: t.field }]}>
              {r.best && r.best.kg ? (
                <View style={[styles.bar, { width: `${Math.max(4, (r.best.kg / max) * 100)}%`, backgroundColor: seance.color }]} />
              ) : null}
            </View>
            <Text style={[styles.val, { color: t.ink }]}>
              {r.best ? `${r.best.kg != null ? fr(r.best.kg) : '–'} kg × ${r.best.reps ?? '–'}` : '—'}
            </Text>
          </View>
        ))}
      </View>

      <Text style={[styles.foot, { color: t.mute }]}>
        Rappel du programme : la progression se mesure aussi en répétitions propres, pas seulement en kilos.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  phase: { marginTop: 16, padding: 14, borderRadius: 14 },
  phaseTitle: { fontSize: 22, fontWeight: '800' },
  phaseTxt: { fontSize: 13, opacity: 0.8, marginTop: 2 },
  label: { fontSize: 13, marginTop: 16, marginBottom: 6 },
  chips: { gap: 6, paddingRight: 8 },
  chip: { minHeight: 40, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, justifyContent: 'center' },
  exList: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  exChip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1 },
  card: { marginTop: 14, padding: 14, borderRadius: 14, borderWidth: 1 },
  gainTxt: { fontSize: 14, marginBottom: 10 },
  gain: { fontSize: 28, fontWeight: '800' },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 5 },
  week: { width: 28, fontWeight: '700' },
  track: { flex: 1, height: 14, borderRadius: 7, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: 7 },
  val: { width: 100, textAlign: 'right', fontSize: 14, fontWeight: '600' },
  foot: { fontSize: 13, marginTop: 14 },
});
