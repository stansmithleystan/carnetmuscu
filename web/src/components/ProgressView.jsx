import { useState } from 'react';
import { SEANCES, WEEKS, sessionKey, toNumber } from '@shared/data.js';
import { shade } from '@shared/theme.js';
import { Enter, GrowBar, Hero, Press } from './ui';

// Meilleure série d'une semaine : la plus lourde, puis le plus de reps
function bestSet(session, exIndex) {
  let best = null;
  const sets = (session && session.sets[exIndex]) || [];
  sets.forEach((v) => {
    if (!v) return;
    const kg = toNumber(v[0]);
    const reps = toNumber(v[1]);
    if (kg == null && reps == null) return;
    if (!best || (kg || 0) > (best.kg || 0) || ((kg || 0) === (best.kg || 0) && (reps || 0) > (best.reps || 0))) {
      best = { kg, reps };
    }
  });
  return best;
}

const fr = (n) => String(Math.round(n * 10) / 10).replace('.', ',');

export default function ProgressView({ data }) {
  const [seanceId, setSeanceId] = useState('PA');
  const [exIndex, setExIndex] = useState(0);
  const seance = SEANCES.find((s) => s.id === seanceId);

  const rows = WEEKS.map((w) => ({ w, best: bestSet(data.sessions[sessionKey(seanceId, w)], exIndex) }));
  const max = Math.max(1, ...rows.map((r) => (r.best && r.best.kg) || 0));
  const withKg = rows.filter((r) => r.best && r.best.kg);
  const gain = withKg.length > 1 ? withKg[withKg.length - 1].best.kg - withKg[0].best.kg : null;

  return (
    <div>
      <Hero
        color={seance.color}
        kicker="Progression"
        title={gain != null ? `${gain > 0 ? '+' : ''}${fr(gain)} kg` : 'Tes charges'}
        subtitle={gain != null ? `depuis la semaine ${withKg[0].w} · ${seance.exercises[exIndex][0]}` : 'Meilleure série de chaque semaine'}
      />

      <div className="label">Séance</div>
      <div className="hscroll">
        {SEANCES.map((s) => {
          const on = s.id === seanceId;
          return (
            <Press
              key={s.id}
              className={`chip-btn ${on ? 'on' : ''}`}
              style={{ '--c': s.color, '--cbg': shade(s.color, -0.7) }}
              onClick={() => { setSeanceId(s.id); setExIndex(0); }}
            >
              {s.name}
            </Press>
          );
        })}
      </div>

      <div className="label">Exercice</div>
      <div className="wrap-list">
        {seance.exercises.map((ex, i) => (
          <Press
            key={ex[0]}
            className={`ex-chip ${i === exIndex ? 'on' : ''}`}
            style={{ '--c': seance.color }}
            onClick={() => setExIndex(i)}
          >
            {ex[0]}
          </Press>
        ))}
      </div>

      <Enter key={`${seanceId}-${exIndex}`} className="card bars">
        {gain == null ? <p className="muted">Note au moins deux semaines pour voir ta progression.</p> : null}
        {rows.map((r, i) => (
          <div key={r.w} className="bar-row">
            <span className="bar-week">S{r.w}</span>
            <GrowBar
              className="flex1"
              height={16}
              delay={i * 60}
              track="var(--field)"
              value={r.best && r.best.kg ? Math.max(0.04, r.best.kg / max) : 0}
              colors={[shade(seance.color, -0.3), seance.color]}
            />
            <span className={`bar-val ${r.best ? '' : 'muted'}`}>
              {r.best ? `${r.best.kg != null ? fr(r.best.kg) : '–'} kg × ${r.best.reps ?? '–'}` : '—'}
            </span>
          </div>
        ))}
      </Enter>

      <p className="foot left">Rappel du programme : la progression se mesure aussi en répétitions propres, pas seulement en kilos.</p>
    </div>
  );
}
