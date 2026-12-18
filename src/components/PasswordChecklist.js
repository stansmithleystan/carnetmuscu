import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { PASSWORD_RULES } from '../passwordRules';
import { useTheme } from '../theme';

// Liste des règles du mot de passe, cochées au fur et à mesure de la saisie
export default function PasswordChecklist({ password }) {
  const t = useTheme();
  return (
    <View style={styles.wrap} accessibilityLabel="Règles du mot de passe">
      {PASSWORD_RULES.map((r) => {
        const ok = r.test(password);
        return (
          <View key={r.label} style={styles.row}>
            <Text style={[styles.mark, { color: ok ? t.ok : t.mute }]}>{ok ? '✓' : '○'}</Text>
            <Text style={[styles.txt, { color: ok ? t.ok : t.mute }]}>{r.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 10, gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center' },
  mark: { width: 20, fontSize: 14, fontWeight: '900' },
  txt: { fontSize: 13, fontWeight: '600' },
});
