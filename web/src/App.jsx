import { useCallback, useEffect, useRef, useState } from 'react';
import { seanceDuJour, sessionKey, todayFr } from '@shared/data.js';
import { load, save } from './storage';
import { useRestTimer } from './useRestTimer';
import { Enter } from './components/ui';
import Cover from './components/Cover';
import Splash from './components/Splash';
import Header from './components/Header';
import SessionView from './components/SessionView';
import ProgressView from './components/ProgressView';
import TestsView from './components/TestsView';
import RestTimer from './components/RestTimer';

function Carnet() {
  const [data, setData] = useState(load);
  const [status, setStatus] = useState('Sur ce téléphone');
  const [view, setView] = useState('log');
  const [seanceId, setSeanceId] = useState(seanceDuJour());
  const dataRef = useRef(data);
  const rest = useRestTimer();

  dataRef.current = data;

  // Enregistrement dans le navigateur à chaque modification
  useEffect(() => {
    setStatus(save(data) ? 'Sur ce téléphone' : 'Stockage indisponible');
  }, [data]);

  const week = data.week;
  const key = sessionKey(seanceId, week);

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
    </div>
  );
}

// Couverture → Carnet
export default function App() {
  // L'adresse se termine par #carnet une fois l'appli ouverte : un rechargement y revient directement
  const [screen, setScreen] = useState(() => (window.location.hash === '#carnet' ? 'app' : 'cover'));
  const start = () => {
    window.history.replaceState(null, '', '#carnet');
    setScreen('app');
    window.scrollTo({ top: 0 });
  };
  const [loading, setLoading] = useState(true);
  const endLoading = useCallback(() => setLoading(false), []);
  return (
    <>
      {screen === 'cover' ? <Cover onStart={start} /> : <Carnet />}
      {loading ? <Splash onDone={endLoading} /> : null}
    </>
  );
}
