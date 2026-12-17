import { useEffect, useRef, useState } from 'react';

// Petit « bip » de fin de repos (le son ne part qu'après un premier toucher, règle des navigateurs)
let audio;
function beep() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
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

// iPhone : Safari ne permet pas de faire vibrer, mais depuis iOS 18 il donne un petit
// retour haptique quand on bascule un interrupteur (<input switch>). On en garde un
// invisible et on le bascule. Ne marche que pendant un toucher de l'utilisateur.
let hapticLabel;
function iosTick() {
  try {
    if (!hapticLabel) {
      hapticLabel = document.createElement('label');
      hapticLabel.setAttribute('aria-hidden', 'true');
      hapticLabel.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.setAttribute('switch', '');
      input.tabIndex = -1;
      hapticLabel.appendChild(input);
      document.body.appendChild(hapticLabel);
    }
    hapticLabel.click();
  } catch {
    // pas de retour haptique disponible
  }
}

// Retour haptique au toucher : vibration sur Android, petit « tic » sur iPhone
export function hapticTap(pattern) {
  if (navigator.vibrate) navigator.vibrate(pattern);
  else iosTick();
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
    if (audio && audio.state === 'suspended') audio.resume();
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
