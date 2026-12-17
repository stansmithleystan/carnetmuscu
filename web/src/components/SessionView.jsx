import { SEANCES, PHASES, sessionKey, nbSeries, formatRest } from '@shared/data.js';
import { shade } from '@shared/theme.js';
import { Enter, GrowBar, Hero, Press } from './ui';
import SetRow from './SetRow';

export default function SessionView({ data, week, seanceId, updateSet, toggleSet, setDate, startRest }) {
  const seance = SEANCES.find((s) => s.id === seanceId);
  const session = data.sessions[sessionKey(seanceId, week)] || { sets: {} };
  const previous = data.sessions[sessionKey(seanceId, week - 1)];
  const k = `${seanceId}-${week}`;

  let total = 0;
  let done = 0;
  seance.exercises.forEach((ex, i) => {
    const n = nbSeries(ex, week);
    total += n;
    for (let j = 0; j < n; j += 1) if (((session.sets[i] || [])[j] || [])[2]) done += 1;
  });
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <div>
      <Hero
        key={k}
        color={seance.color}
        kicker={`${seance.tag} · semaine ${week}`}
        title={seance.name}
        subtitle={PHASES[week]}
        right={(
          <label className="date">
            <span>Date</span>
            <input value={session.date || ''} onChange={(e) => setDate(e.target.value)} placeholder="jj/mm/aaaa" inputMode="numeric" />
          </label>
        )}
      >
        <div className="prog-row">
          <span>{done} / {total} séries</span>
          <b>{pct} %</b>
        </div>
        <GrowBar value={total ? done / total : 0} colors={['#ffffff', 'rgba(255,255,255,0.75)']} height={10} />
      </Hero>

      {seance.exercises.map((ex, i) => {
        const n = nbSeries(ex, week);
        const rows = [];
        let exDone = 0;
        for (let j = 0; j < n; j += 1) {
          const extra = ex[5] && j === ex[1];
          const value = (session.sets[i] || [])[j];
          if (value && value[2]) exDone += 1;
          rows.push(
            <SetRow
              key={j}
              label={extra ? '+1' : String(j + 1)}
              value={value}
              prev={previous ? (previous.sets[i] || [])[j] : null}
              prevWeek={week - 1}
              onChange={(field, v) => updateSet(i, j, field, v)}
              onToggle={() => {
                const willBeDone = toggleSet(i, j);
                if (willBeDone) startRest(ex[3], ex[0]);
              }}
            />,
          );
        }
        const complete = exDone === n;

        return (
          <Enter key={`${k}-${i}`} delay={90 * (i + 1)}>
            <section
              className={`card ex ${complete ? 'complete' : ''}`}
              style={{ '--c': seance.color, '--c2': shade(seance.color, -0.45), '--cdim': shade(seance.color, -0.82), '--cline': shade(seance.color, -0.4) }}
            >
              <div className="ex-head">
                <div className="badge">{String(i + 1).padStart(2, '0')}</div>
                <div className="ex-txt">
                  <h2>{ex[0]}</h2>
                  <div className="chips">
                    <span className="chip strong">{n} × {ex[2]}</span>
                    <span className="chip">repos {formatRest(ex[3])}</span>
                    {complete ? <span className="chip ok">✓ Terminé</span> : null}
                  </div>
                  <p className="tip">{ex[4]}</p>
                </div>
              </div>
              <div className="sets">{rows}</div>
              <Press className="rest-btn" onClick={() => startRest(ex[3], ex[0])}>
                ⏱ Lancer le repos · {formatRest(ex[3])}
              </Press>
            </section>
          </Enter>
        );
      })}

      <p className="foot">Les chiffres grisés sont ceux de la semaine précédente. Valider une série lance le repos.</p>
    </div>
  );
}
