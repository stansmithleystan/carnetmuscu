import { SEANCES, WEEKS } from '@shared/data.js';
import { shade } from '@shared/theme.js';
import { Press, tap } from './ui';

const VIEWS = [
  { id: 'log', label: 'Séance' },
  { id: 'prog', label: 'Progression' },
  { id: 'tests', label: 'Tests' },
];

export default function Header({ view, setView, week, setWeek, seanceId, setSeanceId, status, onAccount }) {
  const idx = VIEWS.findIndex((v) => v.id === view);

  return (
    <>
    <header className="header">
      <div className="header-top">
        <div className="brand">
          Carnet <span>muscu</span>
        </div>
        <div className="top-right">
          <div className="status">
            <i />
            {status}
          </div>
          {onAccount ? (
            <Press className="logout" onClick={onAccount} aria-label="Mon compte" title="Mon compte">{'⚙\uFE0E'}</Press>
          ) : null}
        </div>
      </div>

      {/* Onglets avec un indicateur qui glisse */}
      <nav className="seg" role="tablist">
        <div className="seg-ind" style={{ transform: `translateX(${idx * 100}%)` }} />
        {VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            role="tab"
            aria-selected={v.id === view}
            className={`seg-btn ${v.id === view ? 'on' : ''}`}
            onClick={() => { tap(); setView(v.id); }}
          >
            {v.label}
          </button>
        ))}
      </nav>
    </header>

    <div className="subnav">
      {view !== 'tests' && (
        <div className="weeks">
          {WEEKS.map((w) => (
            <button
              key={w}
              type="button"
              className={`week ${w === week ? 'on' : ''} ${w === 6 ? 'deload' : ''}`}
              aria-label={`Semaine ${w}${w === 6 ? ' (décharge)' : ''}`}
              aria-pressed={w === week}
              onClick={() => { tap(); setWeek(w); }}
            >
              {w}
            </button>
          ))}
        </div>
      )}

      {view === 'log' && (
        <div className="seances">
          {SEANCES.map((s) => {
            const on = s.id === seanceId;
            return (
              <Press
                key={s.id}
                className={`seance ${on ? 'on' : ''}`}
                aria-pressed={on}
                style={{ '--c': s.color, '--cbg': shade(s.color, -0.72) }}
                onClick={() => setSeanceId(s.id)}
              >
                <i />
                <span className="seance-txt">
                  <b>{s.name}</b>
                  <small>{s.tag}</small>
                </span>
              </Press>
            );
          })}
        </div>
      )}
    </div>
    </>
  );
}
