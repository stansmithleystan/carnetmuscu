import { unlockAudio, vibrate } from '../useRestTimer';

// Une série : kg, reps, case « faite » qui se retourne en 3D. prev = [kg, reps] de la semaine précédente.
export default function SetRow({ label, value, prev, prevWeek, onChange, onToggle }) {
  const [kg = '', reps = '', done = false] = value || [];
  const hasPrev = prev && (prev[0] || prev[1]);

  return (
    <div className={`set ${done ? 'done' : ''}`}>
      <div className="set-row">
        <span className={`set-num ${label === '+1' ? 'extra' : ''}`}>{label}</span>

        {[['kg', kg, 'decimal', 'kilos'], ['reps', reps, 'numeric', 'répétitions']].map(([lab, val, mode, a11y], i) => (
          <label key={lab} className="field">
            <span>{lab}</span>
            <input
              value={val}
              onChange={(e) => onChange(i, e.target.value)}
              placeholder={prev && prev[i] ? String(prev[i]) : ''}
              inputMode={mode}
              enterKeyHint="done"
              aria-label={`Série ${label}, ${a11y}`}
            />
          </label>
        ))}

        {/* La case est un <label> qui contient un interrupteur caché : sur iPhone (iOS 18+),
            le vrai toucher du doigt bascule l'interrupteur, et Safari donne alors un retour haptique.
            Android vibre avec navigator.vibrate. */}
        <label
          className={`check ${done ? 'on' : ''}`}
          role="checkbox"
          tabIndex={0}
          aria-checked={!!done}
          aria-label={`Série ${label} faite`}
          onClick={(e) => {
            if (e.target.tagName === 'INPUT') return; // le clic relayé à l'interrupteur
            vibrate(done ? 8 : [12, 40, 20]);
            unlockAudio();
            onToggle();
          }}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); unlockAudio(); onToggle(); }
          }}
        >
          <input type="checkbox" switch="" className="haptic-switch" tabIndex={-1} aria-hidden="true" />
          <span className="check-inner">
            <span className="check-face front">✓</span>
            <span className="check-face back">✓</span>
          </span>
        </label>
      </div>

      {hasPrev ? (
        <div className="set-prev">
          sem. {prevWeek} : {prev[0] || '–'} kg × {prev[1] || '–'}
        </div>
      ) : null}
    </div>
  );
}
