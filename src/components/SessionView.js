import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SEANCES, PHASES, sessionKey, nbSeries, formatRest } from '../data';
import { useTheme, shade } from '../theme';
import { Enter, GrowBar, Press3D } from '../anim';
import Hero from './Hero';
import SetRow from './SetRow';

export default function SessionView({ data, week, seanceId, updateSet, toggleSet, setDate, startRest }) {
  const t = useTheme();
  const seance = SEANCES.find((s) => s.id === seanceId);
  const session = data.sessions[sessionKey(seanceId, week)] || { sets: {} };
  const previous = data.sessions[sessionKey(seanceId, week - 1)];
  const k = `${seanceId}-${week}`;

  let total = 0;
  let done = 0;
  seance.exercises.forEach((ex, i) => {
    const n = nbSeries(ex, week);
    total += n;
    for (let j = 0; j < n; j += 1) if (((session.sets[i] || [])[j] || [])[2]) done += 1;
  });
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <View>
      <Hero
        key={k}
        color={seance.color}
        kicker={`${seance.tag} · semaine ${week}`}
        title={seance.name}
        subtitle={PHASES[week]}
        right={(
          <View>
            <Text style={styles.dateLab}>Date</Text>
            <TextInput
              value={session.date || ''}
              onChangeText={setDate}
              placeholder="jj/mm/aaaa"
              placeholderTextColor="rgba(255,255,255,0.45)"
              keyboardType="numbers-and-punctuation"
              style={styles.date}
            />
          </View>
        )}
      >
        <View style={styles.progRow}>
          <Text style={styles.progTxt}>{done} / {total} séries</Text>
          <Text style={styles.progPct}>{pct} %</Text>
        </View>
        <GrowBar value={total ? done / total : 0} colors={['#ffffff', 'rgba(255,255,255,0.75)']} height={10} />
      </Hero>

      {seance.exercises.map((ex, i) => {
        const n = nbSeries(ex, week);
        const rows = [];
        let exDone = 0;
        for (let j = 0; j < n; j += 1) {
          const extra = ex[5] && j === ex[1];
          const value = (session.sets[i] || [])[j];
          if (value && value[2]) exDone += 1;
          rows.push(
            <SetRow
              key={j}
              label={extra ? '+1' : String(j + 1)}
              value={value}
              color={seance.color}
              prev={previous ? (previous.sets[i] || [])[j] : null}
              prevWeek={week - 1}
              onChange={(field, v) => updateSet(i, j, field, v)}
              onToggle={() => {
                const willBeDone = toggleSet(i, j);
                if (willBeDone) startRest(ex[3], ex[0]);
              }}
            />,
          );
        }
        const complete = exDone === n;

        return (
          <Enter key={`${k}-${i}`} delay={90 * (i + 1)}>
            <View style={[styles.card, { backgroundColor: t.card, borderColor: complete ? t.ok : t.line }]}>
              <View style={styles.cardHead}>
                <LinearGradient colors={[seance.color, shade(seance.color, -0.45)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.badge, { shadowColor: seance.color }]}>
                  <Text style={styles.badgeTxt}>{String(i + 1).padStart(2, '0')}</Text>
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.exName, { color: t.ink }]}>{ex[0]}</Text>
                  <View style={styles.metaRow}>
                    <View style={[styles.chip, { backgroundColor: t.card2 }]}>
                      <Text style={[styles.chipTxt, { color: t.ink }]}>{n} × {ex[2]}</Text>
                    </View>
                    <View style={[styles.chip, { backgroundColor: t.card2 }]}>
                      <Text style={[styles.chipTxt, { color: t.mute }]}>repos {formatRest(ex[3])}</Text>
                    </View>
                    {complete ? (
                      <View style={[styles.chip, { backgroundColor: 'rgba(34,214,122,0.15)' }]}>
                        <Text style={[styles.chipTxt, { color: t.ok }]}>✓ Terminé</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={[styles.tip, { color: t.mute }]}>{ex[4]}</Text>
                </View>
              </View>
              <View style={styles.sets}>{rows}</View>
              <Press3D onPress={() => startRest(ex[3], ex[0])} style={[styles.restBtn, { borderColor: shade(seance.color, -0.4), backgroundColor: shade(seance.color, -0.82) }]}>
                <Text style={{ color: seance.color, fontWeight: '800' }}>⏱  Lancer le repos · {formatRest(ex[3])}</Text>
              </Press3D>
            </View>
          </Enter>
        );
      })}

      <Text style={[styles.foot, { color: t.mute }]}>
        Les chiffres grisés sont ceux de la semaine précédente. Valider une série lance le repos.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  dateLab: { color: 'rgba(255,255,255,0.75)', fontSize: 11, fontWeight: '700', marginBottom: 3, textTransform: 'uppercase', letterSpacing: 0.8 },
  date: {
    width: 116, minHeight: 40, borderRadius: 12, paddingHorizontal: 10, fontSize: 15, fontWeight: '700',
    color: '#fff', backgroundColor: 'rgba(0,0,0,0.3)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)',
  },
  progRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 16, marginBottom: 7 },
  progTxt: { color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: '700' },
  progPct: { color: '#fff', fontSize: 20, fontWeight: '900' },
  card: {
    marginTop: 14, borderRadius: 22, borderWidth: 1, padding: 12,
    shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 16, shadowOffset: { width: 0, height: 10 }, elevation: 6,
  },
  cardHead: { flexDirection: 'row', gap: 12, paddingHorizontal: 2, paddingTop: 2, paddingBottom: 8 },
  badge: {
    width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center',
    shadowOpacity: 0.6, shadowRadius: 8, shadowOffset: { width: 0, height: 4 },
  },
  badgeTxt: { color: '#fff', fontSize: 16, fontWeight: '900' },
  exName: { fontSize: 18, fontWeight: '900', letterSpacing: -0.3 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  chip: { borderRadius: 9, paddingHorizontal: 8, paddingVertical: 3 },
  chipTxt: { fontSize: 12, fontWeight: '800' },
  tip: { fontSize: 13, marginTop: 6, fontStyle: 'italic' },
  sets: { paddingBottom: 6 },
  restBtn: {
    marginTop: 4, minHeight: 46, borderRadius: 14, borderWidth: 1, borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center',
  },
  foot: { fontSize: 13, textAlign: 'center', marginTop: 22 },
});
