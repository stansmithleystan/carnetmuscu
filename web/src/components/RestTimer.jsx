import { formatRest } from '@shared/data.js';
import { Press } from './ui';

// Minuteur flottant : arrive en basculant depuis le bas, la barre se vide en douceur
export default function RestTimer({ timer, remaining, addTime, stop }) {
  if (!timer) return null;
  const done = remaining === 0;

  return (
    <div className={`timer ${done ? 'done' : ''}`} role="status" aria-live="polite">
      <div className="timer-track">
        <div className="timer-bar" style={{ width: `${(remaining / timer.total) * 100}%` }} />
      </div>
      <div className="timer-row">
        <span className="timer-time">{formatRest(remaining)}</span>
        <span className="timer-label">{done ? "C'est reparti !" : `Repos · ${timer.label}`}</span>
        <Press className="timer-btn" onClick={() => addTime(15)}>+15 s</Press>
        <Press className="timer-btn ok" onClick={stop}>OK</Press>
      </div>
    </div>
  );
}
