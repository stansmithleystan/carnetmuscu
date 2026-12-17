import { TESTS, COLORS, toNumber } from '@shared/data.js';
import { Enter, Hero } from './ui';

function progression(test, values) {
  const a = toNumber(values[0]);
  const b = toNumber(values[1]);
  if (a == null || b == null || !a) return null;
  if (test.percent) {
    const p = Math.round((b / a - 1) * 100);
    return { txt: `${p >= 0 ? '+' : ''}${p} %`, up: p >= 0 };
  }
  const d = b - a;
  return { txt: `${d >= 0 ? '+' : ''}${d} reps`, up: d >= 0 };
}

export default function TestsView({ data, setTest }) {
  return (
    <div>
      <Hero color={COLORS.green} kicker="Fin de cycle" title="Tests" subtitle="Semaine 1, puis semaine 8 : compare tes résultats" />

      {TESTS.map((test, n) => {
        const values = data.tests[test.id] || ['', ''];
        const res = progression(test, values);
        return (
          <Enter key={test.id} delay={100 * (n + 1)}>
            <section className="card test">
              <h2>{test.name}</h2>
              <p className="meta">
                {test.measure} · objectif <b className="ok">{test.goal}</b>
              </p>
              <div className="test-row">
                {[0, 1].map((x) => (
                  <label key={x} className="field green">
                    <span>{x === 0 ? 'Semaine 1' : 'Semaine 8'}</span>
                    <input value={values[x] || ''} onChange={(e) => setTest(test.id, x, e.target.value)} inputMode="decimal" />
                  </label>
                ))}
                <div className={`result ${res ? (res.up ? 'up' : 'down') : ''}`}>{res ? res.txt : '—'}</div>
              </div>
            </section>
          </Enter>
        );
      })}

      <p className="foot left">
        Si un seul groupe stagne, le problème est local (volume ou exercice). Si les trois stagnent, regarde la récupération et
        l'alimentation.
      </p>
    </div>
  );
}
