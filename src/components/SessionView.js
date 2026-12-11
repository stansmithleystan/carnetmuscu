import React from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { SEANCES, PHASES, sessionKey, nbSeries, formatRest } from '../data';
import { useTheme } from '../theme';
import SetRow from './SetRow';

export default function SessionView({ data, week, seanceId, updateSet, toggleSet, setDate, startRest }) {
  const t = useTheme();
  const seance = SEANCES.find((s) => s.id === seanceId);
  const session = data.sessions[sessionKey(seanceId, week)] || { sets: {} };
  const previous = data.sessions[sessionKey(seanceId, week - 1)];

  return (
    <View>
      <View style={[styles.phase, { backgroundColor: t.ink }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.phaseTitle, { color: t.bg }]}>
            {seance.name} · semaine {week}
          </Text>
          <Text style={[styles.phaseTxt, { color: t.bg }]}>{PHASES[week]}</Text>
        </View>
        <View>
          <Text style={[styles.dateLab, { color: t.bg }]}>Date</Text>
          <TextInput
            value={session.date || ''}
            onChangeText={setDate}
            placeholder="jj/mm/aaaa"
            placeholderTextColor={t.mute}
            keyboardType="numbers-and-punctuation"
            style={[styles.date, { backgroundColor: t.bg, color: t.ink }]}
          />
        </View>
      </View>

      {seance.exercises.map((ex, i) => {
        const n = nbSeries(ex, week);
        const rows = [];
        for (let j = 0; j < n; j += 1) {
          const extra = ex[5] && j === ex[1];
          rows.push(
            <SetRow
              key={j}
              label={extra ? '+1' : String(j + 1)}
              value={(session.sets[i] || [])[j]}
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
        return (
          <View key={ex[0]} style={[styles.card, { backgroundColor: t.card, borderColor: t.line }]}>
            <View style={[styles.cardHead, { borderLeftColor: seance.color }]}>
              <Text style={[styles.exName, { color: t.ink }]}>{ex[0]}</Text>
              <Text style={[styles.meta, { color: t.mute }]}>
                <Text style={{ color: t.ink, fontWeight: '600' }}>{n} × {ex[2]}</Text> reps · repos{' '}
                <Text style={{ color: t.ink, fontWeight: '600' }}>{formatRest(ex[3])}</Text>
              </Text>
              <Text style={[styles.tip, { color: t.mute }]}>{ex[4]}</Text>
            </View>
            <View style={styles.sets}>{rows}</View>
            <Pressable onPress={() => startRest(ex[3], ex[0])} style={[styles.restBtn, { borderColor: t.line }]}>
              <Text style={{ color: t.mute, fontWeight: '600' }}>Lancer le repos · {formatRest(ex[3])}</Text>
            </Pressable>
          </View>
        );
      })}

      <Text style={[styles.foot, { color: t.mute }]}>
        Les chiffres grisés sont ceux de la semaine précédente. Valider une série lance le repos.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  phase: { marginTop: 16, padding: 14, borderRadius: 14, flexDirection: 'row', gap: 12, alignItems: 'center' },
  phaseTitle: { fontSize: 22, fontWeight: '800' },
  phaseTxt: { fontSize: 13, opacity: 0.8, marginTop: 2 },
  dateLab: { fontSize: 12, opacity: 0.8, marginBottom: 2 },
  date: { width: 116, minHeight: 40, borderRadius: 8, paddingHorizontal: 8, fontSize: 15 },
  card: { marginTop: 12, borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  cardHead: { paddingTop: 14, paddingHorizontal: 14, paddingBottom: 8, borderLeftWidth: 6 },
  exName: { fontSize: 19, fontWeight: '800' },
  meta: { fontSize: 14, marginTop: 4 },
  tip: { fontSize: 13, marginTop: 4 },
  sets: { paddingHorizontal: 10, paddingBottom: 6 },
  restBtn: {
    marginHorizontal: 12, marginBottom: 14, minHeight: 44, borderRadius: 10, borderWidth: 1,
    borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center',
  },
  foot: { fontSize: 13, textAlign: 'center', marginTop: 20 },
});
