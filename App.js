import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator, View, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { seanceDuJour, sessionKey, todayFr } from './src/data';
import { loadData, saveData, EMPTY } from './src/storage';
import { useTheme } from './src/theme';
import { useRestTimer } from './src/useRestTimer';
import Header from './src/components/Header';
import SessionView from './src/components/SessionView';
import ProgressView from './src/components/ProgressView';
import TestsView from './src/components/TestsView';
import RestTimerBar from './src/components/RestTimerBar';

function Carnet() {
  const t = useTheme();
  const [data, setData] = useState(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState('log');
  const [seanceId, setSeanceId] = useState(seanceDuJour());
  const dataRef = useRef(data);
  const scrollRef = useRef(null);
  const rest = useRestTimer();

  dataRef.current = data;

  // Chargement au démarrage
  useEffect(() => {
    loadData().then((d) => {
      setData(d);
      setLoaded(true);
    });
  }, []);

  // Sauvegarde automatique (après une courte pause de saisie)
  useEffect(() => {
    if (!loaded) return undefined;
    const id = setTimeout(() => saveData(data), 400);
    return () => clearTimeout(id);
  }, [data, loaded]);

  const week = data.week;
  const key = sessionKey(seanceId, week);

  // Met à jour la séance affichée ; date du jour posée automatiquement à la première saisie
  const editSession = (fn) => {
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
    setData((prev) => {
      const old = prev.sessions[key] || { sets: {} };
      return { ...prev, sessions: { ...prev.sessions, [key]: { ...old, date: value } } };
    });
  };

  const setWeek = (w) => setData((prev) => ({ ...prev, week: w }));

  const setTest = (id, index, value) => {
    setData((prev) => {
      const values = [...(prev.tests[id] || ['', ''])];
      values[index] = value;
      return { ...prev, tests: { ...prev.tests, [id]: values } };
    });
  };

  const changeView = (v) => {
    setView(v);
    if (scrollRef.current) scrollRef.current.scrollTo({ y: 0, animated: false });
  };
  const changeSeance = (id) => {
    setSeanceId(id);
    if (scrollRef.current) scrollRef.current.scrollTo({ y: 0, animated: false });
  };

  if (!loaded) {
    return (
      <View style={[styles.center, { backgroundColor: t.bg }]}>
        <ActivityIndicator color={t.accent} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: t.bg }]} edges={['top', 'left', 'right']}>
      <StatusBar style="auto" />
      <Header
        view={view}
        setView={changeView}
        week={week}
        setWeek={setWeek}
        seanceId={seanceId}
        setSeanceId={changeSeance}
      />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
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
        </ScrollView>
      </KeyboardAvoidingView>
      <RestTimerBar timer={rest.timer} remaining={rest.remaining} addTime={rest.addTime} stop={rest.stop} />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Carnet />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: 16, paddingBottom: 140 },
});
