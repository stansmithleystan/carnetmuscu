import { useEffect, useRef, useState } from 'react';

// Petit « bip » de fin de repos. Sur iPhone, le son doit être « débloqué » pendant un toucher :
// unlockAudio() est appelée quand on coche une série, le bip de fin de repos peut alors partir.
let audio;

export function unlockAudio() {
  try {
    // son de type « lecture » : joue même quand l'iPhone est en mode silencieux (iOS 17+)
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state !== 'running') audio.resume();
    // un son vide, joué pendant le toucher, finit de débloquer le son sur iPhone
    const src = audio.createBufferSource();
    src.buffer = audio.createBuffer(1, 1, 22050);
    src.connect(audio.destination);
    src.start(0);
  } catch {
    // pas de son disponible
  }
}

function beep() {
  try {
    if (!audio) return;
    if (audio.state !== 'running') audio.resume();
    [0, 0.25].forEach((at) => {
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, audio.currentTime + at);
      g.gain.exponentialRampToValueAtTime(0.3, audio.currentTime + at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + at + 0.2);
      o.connect(g).connect(audio.destination);
      o.start(audio.currentTime + at);
      o.stop(audio.currentTime + at + 0.22);
    });
  } catch {
    // pas de son disponible
  }
}

export function vibrate(pattern) {
  if (navigator.vibrate) navigator.vibrate(pattern);
}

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
        vibrate([300, 150, 300]);
        beep();
      }
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [timer]);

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
