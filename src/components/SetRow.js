import React from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../theme';

// Une série : kg, reps, case « faite ». prev = [kg, reps] de la semaine précédente.
export default function SetRow({ label, value, prev, prevWeek, onChange, onToggle }) {
  const t = useTheme();
  const [kg = '', reps = '', done = false] = value || [];
  const hasPrev = prev && (prev[0] || prev[1]);

  const field = [styles.input, { borderColor: t.line, backgroundColor: t.field, color: t.ink }];

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={[styles.num, { color: t.mute }, label === '+1' && styles.extra]}>{label}</Text>

        <View style={styles.field}>
          <Text style={[styles.lab, { color: t.mute }]}>kg</Text>
          <TextInput
            style={field}
            value={kg}
            onChangeText={(v) => onChange(0, v)}
            placeholder={prev && prev[0] ? String(prev[0]) : ''}
            placeholderTextColor={t.mute + '88'}
            keyboardType="decimal-pad"
            returnKeyType="done"
            accessibilityLabel={`Série ${label}, kilos`}
          />
        </View>

        <View style={styles.field}>
          <Text style={[styles.lab, { color: t.mute }]}>reps</Text>
          <TextInput
            style={field}
            value={reps}
            onChangeText={(v) => onChange(1, v)}
            placeholder={prev && prev[1] ? String(prev[1]) : ''}
            placeholderTextColor={t.mute + '88'}
            keyboardType="number-pad"
            returnKeyType="done"
            accessibilityLabel={`Série ${label}, répétitions`}
          />
        </View>

        <Pressable
          onPress={onToggle}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: !!done }}
          accessibilityLabel={`Série ${label} faite`}
          style={[styles.check, { borderColor: done ? t.ok : t.line, backgroundColor: done ? t.ok : 'transparent' }]}
        >
          <Text style={[styles.checkTxt, { color: done ? '#fff' : t.line }]}>✓</Text>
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
  wrap: { paddingVertical: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  num: { width: 30, textAlign: 'center', fontSize: 18, fontWeight: '700' },
  extra: { fontSize: 14 },
  field: { flex: 1, position: 'relative' },
  lab: { position: 'absolute', top: 3, left: 0, right: 0, textAlign: 'center', fontSize: 11, zIndex: 1 },
  input: {
    minHeight: 50, borderRadius: 10, borderWidth: 1, paddingTop: 16, paddingBottom: 4,
    fontSize: 18, fontWeight: '600', textAlign: 'center',
  },
  check: { width: 50, height: 50, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  checkTxt: { fontSize: 22, fontWeight: '800' },
  prev: { fontSize: 12, textAlign: 'center', marginTop: 2, marginLeft: 38, marginRight: 58 },
});
