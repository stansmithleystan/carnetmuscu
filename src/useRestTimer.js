import { useEffect, useRef, useState } from 'react';
import { Vibration } from 'react-native';
import { cancelRestNotification, scheduleRestNotification } from './restNotification';

// Minuteur de repos : start(secondes, nomExercice), addTime(15), stop()
export function useRestTimer() {
  const [timer, setTimer] = useState(null); // { end, total, label }
  const [remaining, setRemaining] = useState(0);
  const buzzed = useRef(false);

  useEffect(() => {
    if (!timer) return undefined;
    const tick = () => {
      const r = Math.max(0, Math.round((timer.end - Date.now()) / 1000));
      setRemaining(r);
      if (r === 0 && !buzzed.current) {
        buzzed.current = true;
        // au retour dans l'appli longtemps après la fin, la notification a déjà prévenu
        if (Date.now() - timer.end < 3000) Vibration.vibrate([0, 300, 150, 300]);
      }
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [timer]);

  // Notification de fin de repos, pour être prévenu même téléphone en veille
  useEffect(() => {
    if (timer) scheduleRestNotification(timer.end, timer.label);
    else cancelRestNotification();
  }, [timer]);

  // Déconnexion / fermeture du carnet : plus de notification en attente
  useEffect(() => () => { cancelRestNotification(); }, []);

  const start = (seconds, label) => {
    buzzed.current = false;
    setTimer({ end: Date.now() + seconds * 1000, total: seconds, label });
  };

  const addTime = (seconds) => {
    if (!timer) return;
    buzzed.current = false;
    setTimer({ ...timer, end: Math.max(timer.end, Date.now()) + seconds * 1000, total: timer.total + seconds });
  };

  const stop = () => setTimer(null);

  return { timer, remaining, start, addTime, stop };
}
