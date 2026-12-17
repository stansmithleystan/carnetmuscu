import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SEANCES, WEEKS, sessionKey, toNumber } from '../data';
import { useTheme, shade } from '../theme';
import { Enter, GrowBar, Press3D } from '../anim';
import Hero from './Hero';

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
      <Hero
        color={seance.color}
        kicker="Progression"
        title={gain != null ? `${gain > 0 ? '+' : ''}${fr(gain)} kg` : 'Tes charges'}
        subtitle={gain != null ? `depuis la semaine ${withKg[0].w} · ${seance.exercises[exIndex][0]}` : 'Meilleure série de chaque semaine'}
      />

      <Text style={[styles.label, { color: t.mute }]}>Séance</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {SEANCES.map((s) => {
          const on = s.id === seanceId;
          return (
            <Press3D
              key={s.id}
              onPress={() => { setSeanceId(s.id); setExIndex(0); }}
              style={[styles.chip, { backgroundColor: on ? shade(s.color, -0.7) : t.card, borderColor: on ? s.color : t.line }]}
            >
              <Text style={{ color: on ? '#fff' : t.ink, fontWeight: '800' }}>{s.name}</Text>
            </Press3D>
          );
        })}
      </ScrollView>

      <Text style={[styles.label, { color: t.mute }]}>Exercice</Text>
      <View style={styles.exList}>
        {seance.exercises.map((ex, i) => {
          const on = i === exIndex;
          return (
            <Press3D
              key={ex[0]}
              onPress={() => setExIndex(i)}
              style={[styles.exChip, { backgroundColor: on ? seance.color : t.card, borderColor: on ? seance.color : t.line }]}
            >
              <Text style={{ color: on ? '#fff' : t.ink, fontSize: 13, fontWeight: on ? '800' : '500' }}>{ex[0]}</Text>
            </Press3D>
          );
        })}
      </View>

      <Enter key={`${seanceId}-${exIndex}`} style={[styles.card, { backgroundColor: t.card, borderColor: t.line }]}>
        {gain == null ? (
          <Text style={[styles.gainTxt, { color: t.mute }]}>Note au moins deux semaines pour voir ta progression.</Text>
        ) : null}
        {rows.map((r, i) => (
          <View key={r.w} style={styles.barRow}>
            <Text style={[styles.week, { color: t.mute }]}>S{r.w}</Text>
            <GrowBar
              style={{ flex: 1 }}
              height={16}
              delay={i * 60}
              track={t.field}
              value={r.best && r.best.kg ? Math.max(0.04, r.best.kg / max) : 0}
              colors={[shade(seance.color, -0.3), seance.color]}
            />
            <Text style={[styles.val, { color: r.best ? t.ink : t.mute }]}>
              {r.best ? `${r.best.kg != null ? fr(r.best.kg) : '–'} kg × ${r.best.reps ?? '–'}` : '—'}
            </Text>
          </View>
        ))}
      </Enter>

      <Text style={[styles.foot, { color: t.mute }]}>
        Rappel du programme : la progression se mesure aussi en répétitions propres, pas seulement en kilos.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 11, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', marginTop: 18, marginBottom: 8 },
  chips: { gap: 6, paddingRight: 8, paddingVertical: 2 },
  chip: { minHeight: 40, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1.5, justifyContent: 'center' },
  exList: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  exChip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1 },
  card: {
    marginTop: 16, padding: 16, borderRadius: 22, borderWidth: 1,
    shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 16, shadowOffset: { width: 0, height: 10 },
  },
  gainTxt: { fontSize: 14, marginBottom: 10 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  week: { width: 26, fontWeight: '900' },
  val: { width: 96, textAlign: 'right', fontSize: 13, fontWeight: '800' },
  foot: { fontSize: 13, marginTop: 16 },
});
