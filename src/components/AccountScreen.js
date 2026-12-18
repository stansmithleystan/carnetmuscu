import React, { useState } from 'react';
import {
  Modal, View, Text, TextInput, ActivityIndicator, KeyboardAvoidingView, ScrollView, Platform, StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  EmailAuthProvider, reauthenticateWithCredential, updatePassword, sendPasswordResetEmail,
} from 'firebase/auth';
import { auth } from '../firebase';
import { messageChangement, messageErreur } from '../authMessages';
import { useTheme, shade } from '../theme';
import { Press3D } from '../anim';
import { passwordError, PASSWORD_HINT } from '../passwordRules';
import PasswordChecklist from './PasswordChecklist';
import { markPasswordOk } from '../passwordFlag';

// Mon compte : e-mail, changement de mot de passe, déconnexion
export default function AccountScreen({ visible, onClose, onLogout }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [focus, setFocus] = useState(null);
  const user = auth.currentUser;

  const close = () => {
    setCurrent(''); setNext(''); setConfirm(''); setError(''); setInfo('');
    onClose();
  };

  const change = async () => {
    setError('');
    setInfo('');
    if (!current) { setError('Entre ton mot de passe actuel.'); return; }
    if (passwordError(next)) { setError(passwordError(next)); return; }
    if (next !== confirm) { setError('Les deux nouveaux mots de passe ne correspondent pas.'); return; }
    if (next === current) { setError("Le nouveau mot de passe doit être différent de l'actuel."); return; }
    setBusy(true);
    try {
      // Firebase demande de confirmer le mot de passe actuel avant de le changer
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, current));
      await updatePassword(user, next);
      await markPasswordOk(user.email);
      setCurrent(''); setNext(''); setConfirm('');
      setInfo('✓ Mot de passe changé. Utilise-le à ta prochaine connexion.');
    } catch (e) {
      setError(messageChangement(e.code));
    } finally {
      setBusy(false);
    }
  };

  const forgot = async () => {
    setError('');
    setInfo('');
    try {
      await sendPasswordResetEmail(auth, user.email);
      setInfo('Mail de réinitialisation envoyé. Pense à vérifier tes spams.');
    } catch (e) {
      setError(messageErreur(e.code));
    }
  };

  const field = (name) => [
    styles.input,
    { borderColor: focus === name ? t.accent : t.line, backgroundColor: t.card, color: t.ink },
  ];
  const props = (name) => ({
    onFocus: () => setFocus(name),
    onBlur: () => setFocus(null),
    placeholderTextColor: t.mute,
    secureTextEntry: true,
    autoCapitalize: 'none',
    autoCorrect: false,
  });
  const label = (name, text) => (
    <Text style={[styles.label, { color: focus === name ? t.accent : t.mute }]}>{text}</Text>
  );

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
      <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.wrap, { paddingBottom: insets.bottom + 24 }]}
          keyboardShouldPersistTaps="handled"
        >
          <Press3D onPress={close} style={styles.back} accessibilityRole="button" accessibilityLabel="Fermer">
            <Text style={{ color: t.mute, fontSize: 16, fontWeight: '700' }}>‹ Retour au carnet</Text>
          </Press3D>

          <Text style={[styles.kicker, { color: t.accent }]}>Mon compte</Text>
          <Text style={[styles.email, { color: t.ink }]}>{user?.email}</Text>

          <Text style={[styles.h2, { color: t.ink }]}>Changer le mot de passe</Text>

          {label('cur', 'Mot de passe actuel')}
          <TextInput style={field('cur')} value={current} onChangeText={setCurrent} textContentType="password" autoComplete="password" returnKeyType="next" {...props('cur')} />

          {label('new', 'Nouveau mot de passe')}
          <TextInput style={field('new')} value={next} onChangeText={setNext} textContentType="newPassword" autoComplete="new-password" placeholder={PASSWORD_HINT} returnKeyType="next" {...props('new')} />
          <PasswordChecklist password={next} />

          {label('new2', 'Confirme le nouveau')}
          <TextInput style={field('new2')} value={confirm} onChangeText={setConfirm} textContentType="newPassword" returnKeyType="go" onSubmitEditing={change} {...props('new2')} />

          {error ? <Text style={[styles.msg, { color: t.accent }]}>{error}</Text> : null}
          {info ? <Text style={[styles.msg, { color: t.ok }]}>{info}</Text> : null}

          <Press3D onPress={change} disabled={busy} hapticKind="medium" accessibilityRole="button" style={[styles.btnWrap, { shadowColor: t.accent }]}>
            <LinearGradient colors={[t.accent, shade(t.accent, -0.35)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.btn}>
              {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnTxt}>Changer le mot de passe</Text>}
            </LinearGradient>
          </Press3D>

          <Press3D onPress={forgot} style={styles.link}>
            <Text style={{ color: t.mute, fontWeight: '700' }}>Mot de passe actuel oublié ?</Text>
          </Press3D>

          <View style={[styles.sep, { backgroundColor: t.line }]} />

          <Press3D
            onPress={() => { close(); onLogout(); }}
            accessibilityRole="button"
            style={[styles.btnAlt, { borderColor: t.line, backgroundColor: t.card }]}
          >
            <Text style={{ color: t.ink, fontWeight: '800', fontSize: 16 }}>⏻  Se déconnecter</Text>
          </Press3D>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 24, paddingTop: 12, flexGrow: 1 },
  back: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  kicker: { fontSize: 12, fontWeight: '900', letterSpacing: 1.4, textTransform: 'uppercase', marginTop: 24 },
  email: { fontSize: 22, fontWeight: '900', marginTop: 6 },
  h2: { fontSize: 26, fontWeight: '900', letterSpacing: -0.6, marginTop: 30, marginBottom: 2 },
  label: { fontSize: 11, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', marginTop: 16, marginBottom: 7 },
  input: { minHeight: 54, borderRadius: 16, borderWidth: 1.5, paddingHorizontal: 16, fontSize: 16, fontWeight: '600' },
  msg: { marginTop: 14, fontSize: 14, fontWeight: '600', lineHeight: 20 },
  btnWrap: { marginTop: 24, borderRadius: 18, shadowOpacity: 0.5, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } },
  btn: { minHeight: 58, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  btnTxt: { color: '#fff', fontSize: 18, fontWeight: '900' },
  link: { alignSelf: 'center', minHeight: 44, justifyContent: 'center', marginTop: 8 },
  sep: { height: 1, marginVertical: 18 },
  btnAlt: { minHeight: 54, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
