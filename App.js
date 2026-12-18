import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator, View, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { onAuthStateChanged, signOut } from 'firebase/auth';

import { auth } from './src/firebase';
import { seanceDuJour, sessionKey, todayFr } from './src/data';
import {
  EMPTY, LOCAL_UID, loadCache, saveCache, loadPending, savePending, loadFromFirestore, saveSession, saveProfile,
} from './src/storage';
import { isFirebaseConfigured } from './src/firebaseConfig';
import { mergeDirty, PROFILE, snapshotOf, unchangedSince } from './src/dbFormat';
import { isPasswordOk } from './src/passwordFlag';
import { RULES_NOTICE } from './src/passwordRules';
import { useTheme } from './src/theme';
import { useRestTimer } from './src/useRestTimer';
import CoverScreen from './src/components/CoverScreen';
import LoginScreen from './src/components/LoginScreen';
import VerifyEmailScreen from './src/components/VerifyEmailScreen';
import SplashScreen from './src/components/SplashScreen';
import Header from './src/components/Header';
import SessionView from './src/components/SessionView';
import ProgressView from './src/components/ProgressView';
import TestsView from './src/components/TestsView';
import RestTimerBar from './src/components/RestTimerBar';
import AccountScreen from './src/components/AccountScreen';
import { Enter } from './src/anim';


function Carnet({ uid, onLogout }) {
  const t = useTheme();
  const [data, setData] = useState(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState('Chargement…');
  const [view, setView] = useState('log');
  const [account, setAccount] = useState(false); // page « Mon compte »
  const [seanceId, setSeanceId] = useState(seanceDuJour());
  const dataRef = useRef(data);
  const dirty = useRef(new Set()); // ce qui reste à envoyer à Firestore
  const scrollRef = useRef(null);
  const rest = useRestTimer();

  dataRef.current = data;

  // Marque une clé à envoyer en ligne, et garde la liste sur le téléphone
  const markDirty = (k) => {
    dirty.current.add(k);
    if (uid !== LOCAL_UID) savePending(uid, [...dirty.current]);
  };

  // 1) copie locale pour ouvrir tout de suite, 2) Firestore pour la version à jour
  useEffect(() => {
    let alive = true;
    (async () => {
      const cached = await loadCache(uid);
      if (alive && cached) {
        setData(cached);
        setLoaded(true);
      }
      // ce qui n'avait pas pu partir avant la fermeture de l'appli passe avant la version en ligne
      (await loadPending(uid)).forEach((k) => dirty.current.add(k));
      if (uid === LOCAL_UID) {
        // mode sans compte : tout reste sur ce téléphone
        if (alive) { setStatus('Sur ce téléphone'); setLoaded(true); }
        return;
      }
      try {
        const remote = await loadFromFirestore(uid);
        if (!alive) return;
        setData((local) => {
          // ce que tu as modifié pendant le chargement est gardé
          const merged = mergeDirty(remote, local, dirty.current);
          saveCache(uid, merged);
          return merged;
        });
        setStatus('Synchronisé ✓');
      } catch (e) {
        if (alive) setStatus(cached ? 'Hors connexion · données de ce téléphone' : 'Impossible de charger le carnet');
      }
      if (alive) setLoaded(true);
    })();
    return () => { alive = false; };
  }, [uid]);

  // Enregistrement : copie locale tout de suite, Firestore après une courte pause de saisie
  useEffect(() => {
    if (!loaded) return undefined;
    saveCache(uid, data);
    if (uid === LOCAL_UID) { dirty.current.clear(); return undefined; }
    if (!dirty.current.size) return undefined;
    const id = setTimeout(async () => {
      const keys = [...dirty.current];
      const sent = dataRef.current;
      setStatus('Enregistrement…');
      try {
        await Promise.all(
          keys.map((k) => (k === PROFILE
            ? saveProfile(uid, sent)
            : saveSession(uid, k, sent.sessions[k] || { sets: {} }))),
        );
        // une clé modifiée pendant l'envoi reste à envoyer
        keys.forEach((k) => {
          if (unchangedSince(dataRef.current, k, snapshotOf(sent, k))) dirty.current.delete(k);
        });
        savePending(uid, [...dirty.current]);
        setStatus(dirty.current.size ? 'Enregistrement…' : 'Enregistré ✓');
      } catch (e) {
        setStatus('Pas de connexion · sera envoyé plus tard');
      }
    }, 800);
    return () => clearTimeout(id);
  }, [data, loaded, uid]);

  // Renvoie ce qui n'a pas pu partir quand on revient dans l'appli (le réseau a pu revenir entre-temps)
  useEffect(() => {
    if (uid === LOCAL_UID) return undefined;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && dirty.current.size) setData((d) => ({ ...d }));
    });
    return () => sub.remove();
  }, [uid]);

  const week = data.week;
  const key = sessionKey(seanceId, week);

  const editSession = (fn) => {
    markDirty(key);
    setData((prev) => {
      const old = prev.sessions[key] || { sets: {} };
      const session = { ...old, sets: { ...old.sets } };
      fn(session);
      if (!session.date) session.date = todayFr();
      return { ...prev, sessions: { ...prev.sessions, [key]: session } };
    });
  };

  const updateSet = (i, j, field, value) => {
    editSession((s) => {
      const sets = [...(s.sets[i] || [])];
      const row = [...(sets[j] || ['', '', false])];
      row[field] = value;
      sets[j] = row;
      s.sets[i] = sets;
    });
  };

  // Retourne true si la série devient « faite » (pour lancer le repos)
  const toggleSet = (i, j) => {
    const current = dataRef.current.sessions[key];
    const wasDone = !!(current && current.sets[i] && current.sets[i][j] && current.sets[i][j][2]);
    editSession((s) => {
      const sets = [...(s.sets[i] || [])];
      const row = [...(sets[j] || ['', '', false])];
      row[2] = !wasDone;
      sets[j] = row;
      s.sets[i] = sets;
    });
    return !wasDone;
  };

  const setDate = (value) => {
    markDirty(key);
    setData((prev) => {
      const old = prev.sessions[key] || { sets: {} };
      return { ...prev, sessions: { ...prev.sessions, [key]: { ...old, date: value } } };
    });
  };

  const setWeek = (w) => {
    markDirty(PROFILE);
    setData((prev) => ({ ...prev, week: w }));
  };

  const setTest = (id, index, value) => {
    markDirty(PROFILE);
    setData((prev) => {
      const values = [...(prev.tests[id] || ['', ''])];
      values[index] = value;
      return { ...prev, tests: { ...prev.tests, [id]: values } };
    });
  };

  const toTop = () => scrollRef.current && scrollRef.current.scrollTo({ y: 0, animated: false });

  if (!loaded) {
    return (
      <View style={[styles.center, { backgroundColor: t.bg }]}>
        <ActivityIndicator color={t.accent} />
        <Text style={{ color: t.mute, marginTop: 10 }}>{status}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: t.bg }]} edges={['top', 'left', 'right']}>
      <StatusBar style="light" />
      <Header
        view={view}
        setView={(v) => { setView(v); toTop(); }}
        week={week}
        setWeek={setWeek}
        seanceId={seanceId}
        setSeanceId={(id) => { setSeanceId(id); toTop(); }}
        status={status}
        onAccount={onLogout ? () => setAccount(true) : undefined}
      />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <Enter key={view} variant="page">
          {view === 'log' && (
            <SessionView
              data={data}
              week={week}
              seanceId={seanceId}
              updateSet={updateSet}
              toggleSet={toggleSet}
              setDate={setDate}
              startRest={rest.start}
            />
          )}
          {view === 'prog' && <ProgressView data={data} />}
          {view === 'tests' && <TestsView data={data} setTest={setTest} />}
          </Enter>
        </ScrollView>
      </KeyboardAvoidingView>
      <RestTimerBar timer={rest.timer} remaining={rest.remaining} addTime={rest.addTime} stop={rest.stop} />
      {onLogout ? <AccountScreen visible={account} onClose={() => setAccount(false)} onLogout={onLogout} /> : null}
    </SafeAreaView>
  );
}

// Couverture → Carnet (sans page de connexion)
// Si aucun compte n'est déjà ouvert sur le téléphone, un compte anonyme Firebase est créé
// automatiquement. Sans réseau, le carnet fonctionne en local (identifiant « local »).
// Couverture → Connexion → Confirmation de l'e-mail → Carnet
// Tant que Firebase n'est pas configuré (src/firebaseConfig.js), le carnet reste sur le téléphone.
function Screens() {
  const t = useTheme();
  const [user, setUser] = useState(undefined); // undefined = on ne sait pas encore
  const [, refresh] = useState(0);
  const [screen, setScreen] = useState('cover'); // 'cover' | 'app'

  useEffect(() => {
    if (!isFirebaseConfigured) { setUser(null); return undefined; }
    return onAuthStateChanged(auth, (u) => setUser(u && !u.isAnonymous ? u : null));
  }, []);

  // Session ouverte avant les règles actuelles du mot de passe : déconnectée une fois,
  // la reconnexion vérifiera le mot de passe
  const [pwOk, setPwOk] = useState(null); // e-mail vérifié, ou null
  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (!user) return undefined;
    let on = true;
    isPasswordOk(user.email).then((ok) => {
      if (!on) return;
      if (ok) setPwOk(user.email);
      else { setNotice(RULES_NOTICE); signOut(auth); }
    });
    return () => { on = false; };
  }, [user]);

  const logout = async () => {
    await signOut(auth);
    setScreen('cover');
  };

  if (screen === 'cover') {
    return (
      <>
        <StatusBar style="light" />
        <CoverScreen onStart={() => setScreen('app')} />
      </>
    );
  }

  if (!isFirebaseConfigured) return <Carnet key={LOCAL_UID} uid={LOCAL_UID} />;

  if (user === undefined) {
    return (
      <View style={[styles.center, { backgroundColor: t.bg }]}>
        <ActivityIndicator color={t.accent} />
      </View>
    );
  }

  if (!user) {
    return (
      <>
        <StatusBar style="light" />
        <LoginScreen key={notice} notice={notice} onBack={() => setScreen('cover')} />
      </>
    );
  }

  if (pwOk !== user.email) {
    return (
      <View style={[styles.center, { backgroundColor: t.bg }]}>
        <ActivityIndicator color={t.accent} />
      </View>
    );
  }

  if (!user.emailVerified) {
    return (
      <>
        <StatusBar style="light" />
        <VerifyEmailScreen key={user.uid} user={user} onVerified={() => refresh((n) => n + 1)} />
      </>
    );
  }

  return <Carnet key={user.uid} uid={user.uid} onLogout={logout} />;
}

// Écran de chargement de 3 s posé par-dessus : en s'effaçant, il laisse voir la couverture
function Root() {
  const [loading, setLoading] = useState(true);
  const endLoading = useCallback(() => setLoading(false), []);
  return (
    <View style={styles.flex}>
      <Screens />
      {loading ? <SplashScreen onDone={endLoading} /> : null}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Root />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: 16, paddingBottom: 140 },
});
