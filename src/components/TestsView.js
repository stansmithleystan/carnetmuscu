import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { TESTS, COLORS, toNumber } from '../data';
import { useTheme } from '../theme';
import { Enter } from '../anim';
import Hero from './Hero';

function progression(test, values) {
  const a = toNumber(values[0]);
  const b = toNumber(values[1]);
  if (a == null || b == null || !a) return null;
  if (test.percent) {
    const p = Math.round((b / a - 1) * 100);
    return { txt: `${p >= 0 ? '+' : ''}${p} %`, up: p >= 0 };
  }
  const d = b - a;
  return { txt: `${d >= 0 ? '+' : ''}${d} reps`, up: d >= 0 };
}

export default function TestsView({ data, setTest }) {
  const t = useTheme();
  const [focus, setFocus] = useState(null);

  return (
    <View>
      <Hero color={COLORS.green} kicker="Fin de cycle" title="Tests" subtitle="Semaine 1, puis semaine 8 : compare tes résultats" />

      {TESTS.map((test, n) => {
        const values = data.tests[test.id] || ['', ''];
        const res = progression(test, values);
        return (
          <Enter key={test.id} delay={100 * (n + 1)}>
            <View style={[styles.card, { backgroundColor: t.card, borderColor: t.line }]}>
              <Text style={[styles.name, { color: t.ink }]}>{test.name}</Text>
              <Text style={[styles.meta, { color: t.mute }]}>
                {test.measure} · objectif <Text style={{ color: t.ok, fontWeight: '800' }}>{test.goal}</Text>
              </Text>
              <View style={styles.row}>
                {[0, 1].map((x) => {
                  const id = `${test.id}-${x}`;
                  const on = focus === id;
                  return (
                    <View key={x} style={styles.field}>
                      <Text style={[styles.lab, { color: on ? t.ok : t.mute }]}>{x === 0 ? 'Semaine 1' : 'Semaine 8'}</Text>
                      <TextInput
                        style={[styles.input, { borderColor: on ? t.ok : t.line, backgroundColor: t.field, color: t.ink }]}
                        value={values[x] || ''}
                        onChangeText={(v) => setTest(test.id, x, v)}
                        onFocus={() => setFocus(id)}
                        onBlur={() => setFocus(null)}
                        keyboardType="decimal-pad"
                      />
                    </View>
                  );
                })}
                <View style={[styles.result, { backgroundColor: res ? (res.up ? 'rgba(34,214,122,0.14)' : 'rgba(255,68,51,0.14)') : t.field }]}>
                  <Text style={[styles.resultTxt, { color: res ? (res.up ? t.ok : t.accent) : t.mute }]}>{res ? res.txt : '—'}</Text>
                </View>
              </View>
            </View>
          </Enter>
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
  card: {
    marginTop: 14, padding: 16, borderRadius: 22, borderWidth: 1,
    shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 16, shadowOffset: { width: 0, height: 10 },
  },
  name: { fontSize: 19, fontWeight: '900' },
  meta: { fontSize: 13, marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  field: { flex: 1 },
  lab: { position: 'absolute', top: 4, left: 0, right: 0, textAlign: 'center', fontSize: 10, fontWeight: '700', textTransform: 'uppercase', zIndex: 1 },
  input: {
    minHeight: 52, borderRadius: 14, borderWidth: 1.5, paddingTop: 16, paddingBottom: 4,
    fontSize: 19, fontWeight: '800', textAlign: 'center',
  },
  result: { width: 92, minHeight: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  resultTxt: { fontSize: 17, fontWeight: '900' },
  foot: { fontSize: 13, marginTop: 16 },
});
