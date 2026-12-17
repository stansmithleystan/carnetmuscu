import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Enter } from '../anim';
import { shade } from '../theme';
import Plate3D from './Plate3D';

// Grande carte colorée en haut de chaque vue, avec un disque qui tourne en fond
export default function Hero({ color, kicker, title, subtitle, right, children }) {
  return (
    <Enter style={[styles.shadow, { shadowColor: color }]}>
      <LinearGradient colors={[shade(color, 0.08), shade(color, -0.62)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <Plate3D size={170} color={shade(color, 0.2)} duration={14000} layers={5} style={styles.plate} />
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            {kicker ? <Text style={styles.kicker}>{kicker}</Text> : null}
            <Text style={styles.title}>{title}</Text>
            {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
          </View>
          {right}
        </View>
        {children}
      </LinearGradient>
    </Enter>
  );
}

const styles = StyleSheet.create({
  shadow: { marginTop: 18, shadowOpacity: 0.45, shadowRadius: 22, shadowOffset: { width: 0, height: 12 }, elevation: 10 },
  hero: { borderRadius: 24, padding: 18, overflow: 'hidden' },
  plate: { right: -50, top: -55, opacity: 0.32 },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  kicker: { color: 'rgba(255,255,255,0.75)', fontSize: 12, fontWeight: '800', letterSpacing: 1.4, textTransform: 'uppercase' },
  title: { color: '#fff', fontSize: 32, fontWeight: '900', letterSpacing: -0.8, marginTop: 2 },
  sub: { color: 'rgba(255,255,255,0.82)', fontSize: 13, marginTop: 4, lineHeight: 18 },
});
