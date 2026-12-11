import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatRest } from '../data';
import { useTheme } from '../theme';

export default function RestTimerBar({ timer, remaining, addTime, stop }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  if (!timer) return null;

  const done = remaining === 0;
  const bg = done ? t.accent : t.ink;
  const fg = done ? '#fff' : t.bg;

  return (
    <View style={[styles.wrap, { backgroundColor: bg, paddingBottom: 12 + insets.bottom }]} accessibilityLiveRegion="polite">
      <View style={[styles.bar, { backgroundColor: t.accent, width: `${(remaining / timer.total) * 100}%` }]} />
      <View style={styles.row}>
        <Text style={[styles.time, { color: fg }]}>{formatRest(remaining)}</Text>
        <Text style={[styles.label, { color: fg }]} numberOfLines={2}>
          {done ? "C'est reparti !" : `Repos · ${timer.label}`}
        </Text>
        <Pressable onPress={() => addTime(15)} style={styles.btn}>
          <Text style={[styles.btnTxt, { color: fg }]}>+15 s</Text>
        </Pressable>
        <Pressable onPress={stop} style={styles.btn}>
          <Text style={[styles.btnTxt, { color: fg }]}>OK</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  bar: { height: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingTop: 12 },
  time: { fontSize: 36, fontWeight: '800', minWidth: 80, fontVariant: ['tabular-nums'] },
  label: { flex: 1, fontSize: 14, opacity: 0.9 },
  btn: { minHeight: 44, paddingHorizontal: 14, borderRadius: 10, backgroundColor: 'rgba(127,127,127,0.25)', justifyContent: 'center' },
  btnTxt: { fontWeight: '700' },
});
