import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { TESTS, toNumber } from '../data';
import { useTheme } from '../theme';

function progression(test, values) {
  const a = toNumber(values[0]);
  const b = toNumber(values[1]);
  if (a == null || b == null || !a) return '—';
  if (test.percent) {
    const p = Math.round((b / a - 1) * 100);
    return `${p >= 0 ? '+' : ''}${p} %`;
  }
  const d = b - a;
  return `${d >= 0 ? '+' : ''}${d} reps`;
}

export default function TestsView({ data, setTest }) {
  const t = useTheme();

  return (
    <View>
      <View style={[styles.phase, { backgroundColor: t.ink }]}>
        <Text style={[styles.phaseTitle, { color: t.bg }]}>Tests de fin de cycle</Text>
        <Text style={[styles.phaseTxt, { color: t.bg }]}>Semaine 1, puis semaine 8 : compare</Text>
      </View>

      {TESTS.map((test) => {
        const values = data.tests[test.id] || ['', ''];
        const field = [styles.input, { borderColor: t.line, backgroundColor: t.field, color: t.ink }];
        return (
          <View key={test.id} style={[styles.card, { backgroundColor: t.card, borderColor: t.line }]}>
            <Text style={[styles.name, { color: t.ink }]}>{test.name}</Text>
            <Text style={[styles.meta, { color: t.mute }]}>
              {test.measure} · objectif <Text style={{ color: t.ink, fontWeight: '600' }}>{test.goal}</Text>
            </Text>
            <View style={styles.row}>
              {[0, 1].map((x) => (
                <View key={x} style={styles.field}>
                  <Text style={[styles.lab, { color: t.mute }]}>{x === 0 ? 'Semaine 1' : 'Semaine 8'}</Text>
                  <TextInput
                    style={field}
                    value={values[x] || ''}
                    onChangeText={(v) => setTest(test.id, x, v)}
                    keyboardType="decimal-pad"
                  />
                </View>
              ))}
              <Text style={[styles.result, { color: t.ok }]}>{progression(test, values)}</Text>
            </View>
          </View>
        );
      })}

      <Text style={[styles.foot, { color: t.mute }]}>
        Si un seul groupe stagne, le problème est local (volume ou exercice). Si les trois stagnent, regarde la
        récupération et l'alimentation.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  phase: { marginTop: 16, padding: 14, borderRadius: 14 },
  phaseTitle: { fontSize: 22, fontWeight: '800' },
  phaseTxt: { fontSize: 13, opacity: 0.8, marginTop: 2 },
  card: { marginTop: 12, padding: 14, borderRadius: 14, borderWidth: 1 },
  name: { fontSize: 19, fontWeight: '800' },
  meta: { fontSize: 14, marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  field: { flex: 1 },
  lab: { position: 'absolute', top: 3, left: 0, right: 0, textAlign: 'center', fontSize: 11, zIndex: 1 },
  input: {
    minHeight: 50, borderRadius: 10, borderWidth: 1, paddingTop: 16, paddingBottom: 4,
    fontSize: 18, fontWeight: '600', textAlign: 'center',
  },
  result: { width: 90, textAlign: 'center', fontSize: 20, fontWeight: '800' },
  foot: { fontSize: 13, marginTop: 14 },
});
