import React, { useState } from 'react';
import {
  View, Text, TextInput, ActivityIndicator, KeyboardAvoidingView, ScrollView, Platform, StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail,
} from 'firebase/auth';
import { auth } from '../firebase';
import { messageErreur } from '../authMessages';
import { passwordError, PASSWORD_HINT, LOGIN_WEAK } from '../passwordRules';
import { markPasswordOk } from '../passwordFlag';
import PasswordChecklist from './PasswordChecklist';
import { COLORS } from '../data';
import { useTheme, shade } from '../theme';
import { Enter, Press3D } from '../anim';
import Plate3D from './Plate3D';

// Page d'identification : connexion, création de compte (avec mail de confirmation), mot de passe oublié
export default function LoginScreen({ onBack, notice }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState(notice || '');
  const [focus, setFocus] = useState(null);

  const signup = mode === 'signup';

  const submit = async () => {
    setError('');
    setInfo('');
    if (signup && passwordError(password)) {
      setError(passwordError(password));
      return;
    }
    if (signup && password !== confirm) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }
    // compte créé avant les règles actuelles : il doit choisir un nouveau mot de passe
    if (!signup && password && passwordError(password)) {
      setError(LOGIN_WEAK);
      return;
    }
    setBusy(true);
    try {
      if (email.trim() && password) await markPasswordOk(email);
      if (signup) {
        // le mail de confirmation part depuis l'écran suivant (VerifyEmailScreen)
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
      // La suite (écran de confirmation ou carnet) est gérée par App.js
    } catch (e) {
      setError(messageErreur(e.code));
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    setError('');
    setInfo('');
    if (!email.trim()) {
      setError('Entre ton e-mail ci-dessus, puis touche à nouveau « Mot de passe oublié ».');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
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
  });

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[styles.wrap, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Plate3D size={190} color={COLORS.red} duration={9000} float={10} style={styles.plate} />

        <Press3D onPress={onBack} style={styles.back} accessibilityRole="button" accessibilityLabel="Retour">
          <Text style={{ color: t.mute, fontSize: 16, fontWeight: '700' }}>‹ Retour</Text>
        </Press3D>

        <Enter key={mode}>
          <Text style={[styles.kicker, { color: t.accent }]}>{signup ? 'Nouveau compte' : 'Bon retour'}</Text>
          <Text style={[styles.title, { color: t.ink }]}>{signup ? 'Créer un\ncompte' : 'Connexion'}</Text>
          <Text style={[styles.sub, { color: t.mute }]}>
            {signup
              ? 'Ton carnet sera enregistré en ligne et retrouvé sur tous tes appareils. Un mail de confirmation te sera envoyé.'
              : 'Identifie-toi pour retrouver ton carnet.'}
          </Text>
        </Enter>

        <Enter delay={120}>
          <Text style={[styles.label, { color: focus === 'email' ? t.accent : t.mute }]}>E-mail</Text>
          <TextInput
            style={field('email')}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
            autoComplete="email"
            placeholder="toi@exemple.fr"
            returnKeyType="next"
            {...props('email')}
          />

          <Text style={[styles.label, { color: focus === 'pw' ? t.accent : t.mute }]}>Mot de passe</Text>
          <TextInput
            style={field('pw')}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            textContentType={signup ? 'newPassword' : 'password'}
            autoComplete={signup ? 'new-password' : 'password'}
            placeholder={signup ? PASSWORD_HINT : ''}
            returnKeyType={signup ? 'next' : 'go'}
            onSubmitEditing={signup ? undefined : submit}
            {...props('pw')}
          />
          {signup && <PasswordChecklist password={password} />}

          {signup && (
            <>
              <Text style={[styles.label, { color: focus === 'pw2' ? t.accent : t.mute }]}>Confirme le mot de passe</Text>
              <TextInput
                style={field('pw2')}
                value={confirm}
                onChangeText={setConfirm}
                secureTextEntry
                textContentType="newPassword"
                returnKeyType="go"
                onSubmitEditing={submit}
                {...props('pw2')}
              />
            </>
          )}

          {error ? <Text style={[styles.msg, { color: t.accent }]}>{error}</Text> : null}
          {info ? <Text style={[styles.msg, { color: t.ok }]}>{info}</Text> : null}

          <Press3D onPress={submit} disabled={busy} hapticKind="medium" accessibilityRole="button" style={[styles.btnWrap, { shadowColor: t.accent }]}>
            <LinearGradient colors={[t.accent, shade(t.accent, -0.35)]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.btn}>
              {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnTxt}>{signup ? 'Créer mon compte' : 'Se connecter'}</Text>}
            </LinearGradient>
          </Press3D>

          {!signup && (
            <Press3D onPress={reset} style={styles.link}>
              <Text style={{ color: t.mute, fontWeight: '700' }}>Mot de passe oublié ?</Text>
            </Press3D>
          )}

          <View style={[styles.sep, { backgroundColor: t.line }]} />

          <Press3D
            onPress={() => { setMode(signup ? 'login' : 'signup'); setError(''); setInfo(''); }}
            style={[styles.btnAlt, { borderColor: t.line, backgroundColor: t.card }]}
          >
            <Text style={{ color: t.ink, fontWeight: '800', fontSize: 16 }}>
              {signup ? "J'ai déjà un compte" : 'Créer un compte'}
            </Text>
          </Press3D>
        </Enter>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 24, flexGrow: 1 },
  plate: { right: -70, top: 80, opacity: 0.45 },
  back: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  kicker: { fontSize: 12, fontWeight: '900', letterSpacing: 1.4, textTransform: 'uppercase', marginTop: 40 },
  title: { fontSize: 42, fontWeight: '900', letterSpacing: -1.2, lineHeight: 44, marginTop: 6 },
  sub: { fontSize: 15, lineHeight: 21, marginTop: 10, marginBottom: 14, maxWidth: 330 },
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
