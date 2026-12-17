import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { sendEmailVerification, signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { messageErreur } from '../authMessages';
import { SENDER, shouldAutoSend, markSent, heure } from '../verifyQueue';
import { COLORS } from '../data';
import { useTheme, shade } from '../theme';
import { Enter, Press3D, haptic } from '../anim';
import Plate3D from './Plate3D';

const RESEND_WAIT = 60; // secondes entre deux envois

// Écran affiché tant que l'adresse e-mail n'est pas confirmée
export default function VerifyEmailScreen({ user, onVerified }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [wait, setWait] = useState(0);
  const [sentAt, setSentAt] = useState(null);

  // Vérifie l'adresse : recharge le compte et rafraîchit le jeton (pour les règles Firestore)
  const check = async (manual) => {
    if (manual) { setBusy(true); setError(''); setInfo(''); }
    try {
      await user.reload();
      if (auth.currentUser && auth.currentUser.emailVerified) {
        await auth.currentUser.getIdToken(true);
        haptic('success');
        onVerified();
      } else if (manual) {
        setError("Ton adresse n'est pas encore confirmée. Clique sur le lien du mail, puis réessaie.");
      }
    } catch (e) {
      if (manual) setError(messageErreur(e.code));
    } finally {
      if (manual) setBusy(false);
    }
  };

  // Vérification automatique toutes les 4 s, et compte à rebours avant de pouvoir renvoyer le mail
  useEffect(() => {
    const poll = setInterval(() => check(false), 4000);
    const tick = setInterval(() => setWait((w) => Math.max(0, w - 1)), 1000);
    return () => { clearInterval(poll); clearInterval(tick); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Envoie (ou renvoie) le mail et affiche le résultat
  const send = async () => {
    setError('');
    setInfo('');
    markSent(user.uid);
    try {
      await sendEmailVerification(user);
      setSentAt(heure());
      setWait(RESEND_WAIT);
    } catch (e) {
      setError(`Le mail n'a pas pu être envoyé : ${messageErreur(e.code)}`);
      setWait(0);
    }
  };

  // Compte tout juste créé : envoi automatique du mail de confirmation
  useEffect(() => {
    if (shouldAutoSend(user)) send();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <LinearGradient colors={['#0a0c11', '#140c12', '#0a0c11']} style={[styles.wrap, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.art}>
        <Plate3D size={170} color={COLORS.blue} duration={8000} float={14} style={{ left: 40, top: 0 }} />
        <Plate3D size={110} color={COLORS.yellow} duration={6000} float={10} tilt="18deg" style={{ right: 40, top: 70 }} />
      </View>

      <Enter>
        <Text style={[styles.kicker, { color: t.accent }]}>Dernière étape</Text>
        <Text style={[styles.title, { color: t.ink }]}>Vérifie ta{'\n'}boîte mail</Text>
        <Text style={[styles.sub, { color: t.mute }]}>
          Confirme ton adresse{' '}
          <Text style={{ color: t.ink, fontWeight: '800' }}>{user.email}</Text> en cliquant sur le lien du mail de
          confirmation : ton carnet s'ouvrira ici automatiquement.
        </Text>
        <Text style={[styles.hint, { color: t.mute }]}>
          {sentAt ? `✓ Mail envoyé à ${sentAt}. ` : ''}Expéditeur : {SENDER}. Pas reçu ? Regarde dans les spams ou les promotions.
        </Text>
      </Enter>

      <Enter delay={150}>
        {error ? <Text style={[styles.msg, { color: t.accent }]}>{error}</Text> : null}
        {info ? <Text style={[styles.msg, { color: t.ok }]}>{info}</Text> : null}

        <Press3D onPress={() => check(true)} disabled={busy} hapticKind="medium" style={[styles.btnWrap, { shadowColor: t.accent }]}>
          <LinearGradient colors={[t.accent, shade(t.accent, -0.35)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.btn}>
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnTxt}>J'ai confirmé mon adresse</Text>}
          </LinearGradient>
        </Press3D>

        <Press3D
          onPress={send}
          disabled={wait > 0}
          style={[styles.btnAlt, { borderColor: t.line, backgroundColor: t.card, opacity: wait > 0 ? 0.55 : 1 }]}
        >
          <Text style={{ color: t.ink, fontWeight: '800', fontSize: 16 }}>
            {wait > 0 ? `Renvoyer le mail (${wait} s)` : sentAt ? 'Renvoyer le mail' : 'Envoyer le mail de confirmation'}
          </Text>
        </Press3D>

        <Press3D onPress={() => signOut(auth)} style={styles.link}>
          <Text style={{ color: t.mute, fontWeight: '700' }}>Changer d'adresse / se déconnecter</Text>
        </Press3D>
      </Enter>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 24, justifyContent: 'space-between' },
  art: { height: 220 },
  kicker: { fontSize: 12, fontWeight: '900', letterSpacing: 1.4, textTransform: 'uppercase' },
  title: { fontSize: 42, fontWeight: '900', letterSpacing: -1.2, lineHeight: 44, marginTop: 6 },
  sub: { fontSize: 15, lineHeight: 22, marginTop: 12 },
  hint: { fontSize: 13, lineHeight: 19, marginTop: 10 },
  msg: { marginBottom: 6, fontSize: 14, fontWeight: '600', lineHeight: 20 },
  btnWrap: { marginTop: 12, borderRadius: 18, shadowOpacity: 0.5, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } },
  btn: { minHeight: 58, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  btnTxt: { color: '#fff', fontSize: 17, fontWeight: '900' },
  btnAlt: { marginTop: 12, minHeight: 54, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  link: { alignSelf: 'center', minHeight: 44, justifyContent: 'center', marginTop: 8 },
});
