import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { seanceDuJour, sessionKey, todayFr } from '@shared/data.js';
import { mergeDirty, PROFILE, snapshotOf, unchangedSince } from '@shared/dbFormat.js';
import {
  EMPTY, LOCAL_UID, loadCache, saveCache, loadPending, savePending, loadRemote, saveSession, saveProfile,
} from './storage';
import { auth, isFirebaseConfigured } from './firebase';
import { useRestTimer } from './useRestTimer';
import { isPasswordOk } from './passwordFlag';
import { RULES_NOTICE } from '@shared/passwordRules.js';
import { Enter } from './components/ui';
import Cover from './components/Cover';
import Splash from './components/Splash';
import Login from './components/Login';
import VerifyEmail from './components/VerifyEmail';
import Header from './components/Header';
import SessionView from './components/SessionView';
import ProgressView from './components/ProgressView';
import TestsView from './components/TestsView';
import RestTimer from './components/RestTimer';
import Account from './components/Account';

function Carnet({ uid, onLogout }) {
  const local = uid === LOCAL_UID;
  const [data, setData] = useState(() => loadCache(uid) || { ...EMPTY });
  const [loaded, setLoaded] = useState(local);
  const [status, setStatus] = useState(local ? 'Sur ce téléphone' : 'Chargement…');
  const [view, setView] = useState('log');
  const [account, setAccount] = useState(false); // page « Mon compte »
  const closeAccount = useCallback(() => setAccount(false), []);
  const [seanceId, setSeanceId] = useState(seanceDuJour());
  const dataRef = useRef(data);
  // ce qui reste à envoyer en ligne ; ce qui n'avait pas pu partir avant la fermeture de la page
  // est repris, et passe avant la version en ligne
  const dirty = useRef(null);
  if (!dirty.current) dirty.current = new Set(local ? [] : loadPending(uid));
  const rest = useRestTimer();

  dataRef.current = data;

  // Marque une clé à envoyer en ligne, et garde la liste dans le navigateur
  const markDirty = (k) => {
    dirty.current.add(k);
    if (!local) savePending(uid, [...dirty.current]);
  };

  // Chargement de la version en ligne (la copie du navigateur est déjà affichée)
  useEffect(() => {
    if (local) return undefined;
    let alive = true;
    loadRemote(uid)
      .then((remote) => {
        if (!alive) return;
        setData((current) => mergeDirty(remote, current, dirty.current));
        setStatus('Synchronisé ✓');
      })
      .catch(() => {
        if (alive) setStatus(loadCache(uid) ? 'Hors connexion · copie de cet appareil' : 'Impossible de charger le carnet');
      })
      .finally(() => { if (alive) setLoaded(true); });
    return () => { alive = false; };
  }, [uid, local]);

  // Enregistrement : copie dans le navigateur tout de suite, en ligne après une courte pause de saisie
  useEffect(() => {
    if (!loaded) return undefined;
    const ok = saveCache(uid, data);
    if (local) { setStatus(ok ? 'Sur ce téléphone' : 'Stockage indisponible'); return undefined; }
    if (!dirty.current.size) return undefined;
    const id = setTimeout(async () => {
      const keys = [...dirty.current];
      const sent = dataRef.current;
      setStatus('Enregistrement…');
      try {
        await Promise.all(keys.map((k) => (k === PROFILE
          ? saveProfile(uid, sent)
          : saveSession(uid, k, sent.sessions[k] || { sets: {} }))));
        // une clé modifiée pendant l'envoi reste à envoyer
        keys.forEach((k) => {
          if (unchangedSince(dataRef.current, k, snapshotOf(sent, k))) dirty.current.delete(k);
        });
        savePending(uid, [...dirty.current]);
        setStatus(dirty.current.size ? 'Enregistrement…' : 'Enregistré ✓');
      } catch {
        setStatus('Pas de connexion · sera envoyé plus tard');
      }
    }, 800);
    return () => clearTimeout(id);
  }, [data, loaded, uid, local]);

  // Renvoie ce qui n'a pas pu partir dès que la connexion revient
  useEffect(() => {
    const retry = () => setData((d) => ({ ...d }));
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, []);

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

  const toTop = () => window.scrollTo({ top: 0 });

  return (
    <div className={`app ${rest.timer ? 'has-timer' : ''}`}>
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
      <main className="content">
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
      </main>
      <RestTimer timer={rest.timer} remaining={rest.remaining} addTime={rest.addTime} stop={rest.stop} />
      {account && onLogout ? <Account onClose={closeAccount} onLogout={onLogout} /> : null}
    </div>
  );
}

// Couverture → Connexion → Confirmation de l'e-mail → Carnet
// Tant que Firebase n'est pas configuré (src/firebaseConfig.js), le carnet reste dans le navigateur.
function Screens() {
  // L'adresse se termine par #carnet une fois l'appli ouverte : un rechargement y revient directement
  const [screen, setScreen] = useState(() => (window.location.hash === '#carnet' ? 'app' : 'cover'));
  const [user, setUser] = useState(isFirebaseConfigured ? undefined : null); // undefined = en attente
  const [, refresh] = useState(0);

  useEffect(() => (isFirebaseConfigured ? onAuthStateChanged(auth, setUser) : undefined), []);

  // Session ouverte avant les règles actuelles du mot de passe : déconnectée une fois,
  // la reconnexion vérifiera le mot de passe
  const [notice, setNotice] = useState('');
  const pwOk = !!user && isPasswordOk(user.email);
  useEffect(() => {
    if (user && !isPasswordOk(user.email)) { setNotice(RULES_NOTICE); signOut(auth); }
  }, [user]);

  const start = () => {
    window.history.replaceState(null, '', '#carnet');
    setScreen('app');
    window.scrollTo({ top: 0 });
  };
  const back = () => {
    window.history.replaceState(null, '', window.location.pathname);
    setScreen('cover');
  };
  const logout = async () => {
    await signOut(auth);
    back();
  };

  if (screen === 'cover') return <Cover onStart={start} />;
  if (!isFirebaseConfigured) return <Carnet key={LOCAL_UID} uid={LOCAL_UID} />;
  if (user === undefined) return <div className="center-load"><span className="spinner" /></div>;
  if (!user) return <Login key={notice} notice={notice} onBack={back} />;
  if (!pwOk) return <div className="center-load"><span className="spinner" /></div>;
  if (!user.emailVerified) return <VerifyEmail key={user.uid} user={user} onVerified={() => refresh((n) => n + 1)} />;
  return <Carnet key={user.uid} uid={user.uid} onLogout={logout} />;
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const endLoading = useCallback(() => setLoading(false), []);
  return (
    <>
      <Screens />
      {loading ? <Splash onDone={endLoading} /> : null}
    </>
  );
}
