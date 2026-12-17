import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../data';
import { useTheme, shade } from '../theme';
import { haptic, useLoop } from '../anim';

export const SPLASH_MS = 3000;
const EXIT_MS = 450;
const W = 340; // largeur de la barre
const H = 200; // hauteur de la scène
const MID = H / 2;

// Disques chargés un par un (du plus lourd, à l'intérieur, au plus léger)
const PLATES = [
  { size: 150, color: COLORS.red, x: 118, at: 250 },
  { size: 122, color: COLORS.blue, x: 136, at: 1050 },
  { size: 92, color: COLORS.yellow, x: 152, at: 1850 },
];
const LAYERS = 4;
const SQUASH = 0.34; // disque vu de trois quarts : un cercle écrasé en ellipse
const MESSAGES = ['Chargement des disques…', 'Serrage des colliers…', "C'est parti !"];

// Un disque vu de biais : plusieurs ellipses décalées font l'épaisseur
function SidePlate({ size, color, side, x, anim }) {
  const edge = shade(color, -0.45);
  const slide = anim.interpolate({ inputRange: [0, 1], outputRange: [side * 190, 0] });
  const opacity = anim.interpolate({ inputRange: [0, 0.25], outputRange: [0, 1], extrapolate: 'clamp' });

  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity, transform: [{ translateX: slide }] }]}>
      {Array.from({ length: LAYERS }).map((_, k) => {
        const face = k === LAYERS - 1;
        return (
          <View
            key={k}
            style={[
              styles.disc,
              {
                width: size, height: size, borderRadius: size / 2,
                left: W / 2 + side * x - size / 2, top: MID - size / 2,
                backgroundColor: face ? color : shade(edge, k * 0.08),
                transform: [{ translateX: side * k * 3 }, { scaleX: SQUASH }],
              },
            ]}
          >
            {face ? (
              <>
                <View style={[styles.ring, { width: size * 0.7, height: size * 0.7, borderRadius: size * 0.35 }]} />
                <View style={[styles.hub, { width: size * 0.2, height: size * 0.2, borderRadius: size * 0.1 }]} />
              </>
            ) : null}
          </View>
        );
      })}
    </Animated.View>
  );
}

// Écran de chargement de 3 s : une barre de musculation qu'on charge, qui pivote et flotte
export default function SplashScreen({ onDone }) {
  const t = useTheme();
  const plates = useRef(PLATES.map(() => new Animated.Value(0))).current;
  const collar = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const exit = useRef(new Animated.Value(0)).current;
  const intro = useRef(new Animated.Value(0)).current;
  const swing = useLoop(1500, true, Easing.inOut(Easing.sin));
  const bob = useLoop(1500, true, Easing.inOut(Easing.sin));
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const timers = [];
    Animated.spring(intro, { toValue: 1, useNativeDriver: true, speed: 6, bounciness: 8 }).start();
    PLATES.forEach((p, i) => {
      Animated.spring(plates[i], { toValue: 1, delay: p.at, useNativeDriver: true, speed: 9, bounciness: 9 }).start();
      timers.push(setTimeout(() => haptic('medium'), p.at + 280));
    });
    Animated.spring(collar, { toValue: 1, delay: 2500, useNativeDriver: true, speed: 12, bounciness: 6 }).start();

    const id = progress.addListener(({ value }) => setPct(Math.round(value * 100)));
    Animated.timing(progress, { toValue: 1, duration: SPLASH_MS, easing: Easing.linear, useNativeDriver: false }).start();

    timers.push(setTimeout(() => {
      haptic('success');
      Animated.timing(exit, { toValue: 1, duration: EXIT_MS, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() => onDone());
    }, SPLASH_MS));

    return () => { timers.forEach(clearTimeout); progress.removeListener(id); };
  }, [plates, collar, progress, exit, intro, onDone]);

  const message = MESSAGES[pct < 45 ? 0 : pct < 92 ? 1 : 2];

  const wrapStyle = {
    opacity: exit.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
    transform: [{ scale: exit.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] }) }],
  };
  const barbellStyle = {
    opacity: intro,
    transform: [
      { perspective: 900 },
      { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [12, -12] }) },
      { rotateX: '12deg' },
      { rotateY: swing.interpolate({ inputRange: [0, 1], outputRange: ['-24deg', '24deg'] }) },
      { rotateZ: swing.interpolate({ inputRange: [0, 1], outputRange: ['-4deg', '4deg'] }) },
      { scale: intro.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
    ],
  };

  return (
    <Animated.View style={[StyleSheet.absoluteFill, wrapStyle]} accessibilityLabel={`Chargement ${pct} %`}>
      <LinearGradient colors={['#0a0c11', '#22141a', '#0a0c11']} style={styles.wrap}>
        <View style={styles.stage}>
          <Animated.View style={[styles.barbell, barbellStyle]}>
            <LinearGradient colors={['#f2f4f7', '#8d929b', '#4b4f57']} style={styles.bar} />
            {[-1, 1].map((side) => (
              <React.Fragment key={side}>
                <LinearGradient
                  colors={['#ffffff', '#a9aeb6', '#5a5e66']}
                  style={[styles.sleeve, { left: W / 2 + side * 150 - 40 }]}
                />
                {PLATES.map((p, i) => (
                  <SidePlate key={p.color} size={p.size} color={p.color} side={side} x={p.x} anim={plates[i]} />
                ))}
                <Animated.View
                  style={[
                    styles.collar,
                    {
                      left: W / 2 + side * 172 - 15,
                      opacity: collar,
                      transform: [{ translateX: collar.interpolate({ inputRange: [0, 1], outputRange: [side * 120, 0] }) }, { scaleX: SQUASH + 0.1 }],
                    },
                  ]}
                />
              </React.Fragment>
            ))}
          </Animated.View>
          <Animated.View
            style={[styles.shadow, {
              opacity: bob.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0.45] }),
              transform: [{ scaleY: 0.1 }, { scaleX: bob.interpolate({ inputRange: [0, 1], outputRange: [1.1, 0.8] }) }],
            }]}
          />
        </View>

        <View style={styles.txt}>
          <Text style={[styles.title, { color: t.ink }]}>
            CARNET <Text style={{ color: t.accent }}>MUSCU.</Text>
          </Text>
          <View style={[styles.track, { backgroundColor: t.card2 }]}>
            <Animated.View style={[styles.fill, { shadowColor: t.accent, width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}>
              <LinearGradient colors={[t.accent, t.accent2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1, borderRadius: 4 }} />
            </Animated.View>
          </View>
          <View style={styles.row}>
            <Text style={[styles.msg, { color: t.mute }]}>{message}</Text>
            <Text style={[styles.pct, { color: t.ink }]}>{pct} %</Text>
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, gap: 40 },
  stage: { width: W, height: H + 60, alignItems: 'center', justifyContent: 'center' },
  barbell: { width: W, height: H },
  bar: { position: 'absolute', left: 0, width: W, top: MID - 4.5, height: 9, borderRadius: 5 },
  sleeve: { position: 'absolute', width: 80, top: MID - 7.5, height: 15, borderRadius: 4 },
  disc: {
    position: 'absolute', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 6, shadowOffset: { width: 0, height: 4 },
  },
  ring: { position: 'absolute', borderWidth: 3, borderColor: 'rgba(0,0,0,0.22)' },
  hub: { backgroundColor: '#c9ccd2', borderWidth: 3, borderColor: '#8d929b' },
  collar: {
    position: 'absolute', top: MID - 15, width: 30, height: 30, borderRadius: 15,
    backgroundColor: '#d7dae0', borderWidth: 4, borderColor: '#8d929b',
  },
  shadow: { position: 'absolute', bottom: -110, width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(255,68,51,0.13)' },
  txt: { width: '100%', maxWidth: 340 },
  title: { fontSize: 34, fontWeight: '900', letterSpacing: -1, textAlign: 'center' },
  track: { height: 8, marginTop: 18, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4, shadowOpacity: 0.8, shadowRadius: 8, shadowOffset: { width: 0, height: 0 } },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  msg: { fontSize: 13, fontWeight: '600' },
  pct: { fontSize: 13, fontWeight: '800', fontVariant: ['tabular-nums'] },
});
