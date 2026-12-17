import React, { useState } from 'react';
import {
  View, Text, TextInput, Pressable, ActivityIndicator, KeyboardAvoidingView, ScrollView, Platform, StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase';
import { isFirebaseConfigured } from '../firebaseConfig';
import { COLORS } from '../data';
import { useTheme } from '../theme';

function messageErreur(code) {
  switch (code) {
    case 'auth/invalid-email': return "L'adresse e-mail n'est pas valide.";
    case 'auth/missing-password': return 'Entre ton mot de passe.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found': return 'E-mail ou mot de passe incorrect.';
    case 'auth/email-already-in-use': return 'Un compte existe déjà avec cet e-mail. Connecte-toi.';
    case 'auth/weak-password': return 'Mot de passe trop court : 6 caractères minimum.';
    case 'auth/too-many-requests': return 'Trop de tentatives. Réessaie dans quelques minutes.';
    case 'auth/network-request-failed': return 'Pas de connexion internet.';
    case 'auth/operation-not-allowed': return "La connexion par e-mail n'est pas activée dans Firebase.";
    default: return 'Une erreur est survenue. Réessaie.';
  }
}

export default function LoginScreen({ onBack }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const signup = mode === 'signup';

  const submit = async () => {
    setError('');
    setInfo('');
    if (!isFirebaseConfigured) {
      setError('Firebase n’est pas encore configuré : remplis src/firebaseConfig.js.');
      return;
    }
    if (signup && password !== confirm) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }
    setBusy(true);
    try {
      if (signup) await createUserWithEmailAndPassword(auth, email.trim(), password);
      else await signInWithEmailAndPassword(auth, email.trim(), password);
      // La suite est gérée par App.js (onAuthStateChanged)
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
      setInfo('E-mail de réinitialisation envoyé. Pense à vérifier tes spams.');
    } catch (e) {
      setError(messageErreur(e.code));
    }
  };

  const field = [styles.input, { borderColor: t.line, backgroundColor: t.card, color: t.ink }];

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[styles.wrap, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable onPress={onBack} style={styles.back} accessibilityRole="button" accessibilityLabel="Retour">
          <Text style={{ color: t.mute, fontSize: 16, fontWeight: '600' }}>‹ Retour</Text>
        </Pressable>

        <View style={styles.dots}>
          <View style={[styles.dot, { backgroundColor: COLORS.red }]} />
          <View style={[styles.dot, { backgroundColor: COLORS.blue }]} />
          <View style={[styles.dot, { backgroundColor: COLORS.yellow }]} />
        </View>
        <Text style={[styles.title, { color: t.ink }]}>{signup ? 'Créer un compte' : 'Connexion'}</Text>
        <Text style={[styles.sub, { color: t.mute }]}>
          {signup
            ? 'Ton carnet sera enregistré en ligne et retrouvé sur tous tes appareils.'
            : 'Identifie-toi pour retrouver ton carnet.'}
        </Text>

        <Text style={[styles.label, { color: t.mute }]}>E-mail</Text>
        <TextInput
          style={field}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          autoComplete="email"
          placeholder="toi@exemple.fr"
          placeholderTextColor={t.mute}
          returnKeyType="next"
        />

        <Text style={[styles.label, { color: t.mute }]}>Mot de passe</Text>
        <TextInput
          style={field}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          textContentType={signup ? 'newPassword' : 'password'}
          autoComplete={signup ? 'new-password' : 'password'}
          placeholder={signup ? '6 caractères minimum' : ''}
          placeholderTextColor={t.mute}
          returnKeyType={signup ? 'next' : 'go'}
          onSubmitEditing={signup ? undefined : submit}
        />

        {signup && (
          <>
            <Text style={[styles.label, { color: t.mute }]}>Confirme le mot de passe</Text>
            <TextInput
              style={field}
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry
              textContentType="newPassword"
              returnKeyType="go"
              onSubmitEditing={submit}
            />
          </>
        )}

        {error ? <Text style={[styles.msg, { color: COLORS.red }]}>{error}</Text> : null}
        {info ? <Text style={[styles.msg, { color: t.ok }]}>{info}</Text> : null}

        <Pressable
          onPress={submit}
          disabled={busy}
          style={({ pressed }) => [styles.btn, { backgroundColor: t.ink, opacity: busy || pressed ? 0.8 : 1 }]}
          accessibilityRole="button"
        >
          {busy ? <ActivityIndicator color={t.bg} /> : <Text style={[styles.btnTxt, { color: t.bg }]}>{signup ? 'Créer mon compte' : 'Se connecter'}</Text>}
        </Pressable>

        {!signup && (
          <Pressable onPress={reset} style={styles.link}>
            <Text style={{ color: t.mute, fontWeight: '600' }}>Mot de passe oublié ?</Text>
          </Pressable>
        )}

        <View style={[styles.sep, { backgroundColor: t.line }]} />

        <Pressable
          onPress={() => { setMode(signup ? 'login' : 'signup'); setError(''); setInfo(''); }}
          style={[styles.btnAlt, { borderColor: t.line }]}
        >
          <Text style={{ color: t.ink, fontWeight: '700', fontSize: 16 }}>
            {signup ? "J'ai déjà un compte" : 'Créer un compte'}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 24, flexGrow: 1 },
  back: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  dots: { flexDirection: 'row', gap: 8, marginTop: 24 },
  dot: { width: 14, height: 14, borderRadius: 7 },
  title: { fontSize: 36, fontWeight: '900', letterSpacing: -0.8, marginTop: 14 },
  sub: { fontSize: 15, marginTop: 6, marginBottom: 12 },
  label: { fontSize: 13, marginTop: 14, marginBottom: 6 },
  input: { minHeight: 52, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14, fontSize: 16 },
  msg: { marginTop: 14, fontSize: 14 },
  btn: { marginTop: 22, minHeight: 54, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  btnTxt: { fontSize: 17, fontWeight: '800' },
  link: { alignSelf: 'center', minHeight: 44, justifyContent: 'center', marginTop: 6 },
  sep: { height: 1, marginVertical: 18 },
  btnAlt: { minHeight: 52, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
