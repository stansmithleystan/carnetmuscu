import { useEffect, useState } from 'react';
import { COLORS } from '@shared/data.js';
import { shade } from '@shared/theme.js';

export const SPLASH_MS = 3000;
const EXIT_MS = 450;

// Disques chargés un par un sur la barre (du plus lourd, à l'intérieur, au plus léger)
const PLATES = [
  { size: 150, color: COLORS.red, x: 118, at: 250 },
  { size: 122, color: COLORS.blue, x: 136, at: 1050 },
  { size: 92, color: COLORS.yellow, x: 152, at: 1850 },
];
const LAYERS = 5;
const MESSAGES = ['Chargement des disques…', 'Serrage des colliers…', "C'est parti !"];

function Disc({ size, color, side }) {
  const edge = shade(color, -0.45);
  return Array.from({ length: LAYERS }).map((_, i) => {
    const face = i === LAYERS - 1 || i === 0;
    return (
      <div
        key={i}
        className="disc"
        style={{
          width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2,
          background: face ? color : edge,
          transform: `translateX(${side * i * 3}px) rotateY(90deg)`,
        }}
      >
        {face ? (
          <>
            <span className="disc-ring" />
            <span className="disc-hub" />
          </>
        ) : null}
      </div>
    );
  });
}

// Écran de chargement : une barre de musculation en 3D qui tourne pendant qu'on la charge
export default function Splash({ onDone }) {
  const [pct, setPct] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const t0 = performance.now();
    let raf;
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / SPLASH_MS);
      setPct(Math.round(p * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const out = setTimeout(() => setLeaving(true), SPLASH_MS);
    const done = setTimeout(onDone, SPLASH_MS + EXIT_MS);
    return () => { cancelAnimationFrame(raf); clearTimeout(out); clearTimeout(done); };
  }, [onDone]);

  const message = MESSAGES[pct < 45 ? 0 : pct < 92 ? 1 : 2];

  return (
    <div className={`splash ${leaving ? 'out' : ''}`} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Chargement">
      <div className="splash-stage">
        <div className="barbell-lift">
          <div className="barbell">
            <div className="bar" />
            <div className="bar flat" />
            {[-1, 1].map((side) => (
              <div key={side} className="side">
                <div className="sleeve" style={{ transform: `translateX(${side * 150}px)` }} />
                <div className="sleeve flat" style={{ transform: `translateX(${side * 150}px) rotateX(90deg)` }} />
                {PLATES.map((p) => (
                  <div
                    key={p.color}
                    className="plate-slot"
                    style={{ '--from': `${side * (p.x + 180)}px`, '--to': `${side * p.x}px`, animationDelay: `${p.at}ms` }}
                  >
                    <Disc size={p.size} color={p.color} side={side} />
                  </div>
                ))}
                <div className="collar-slot" style={{ '--from': `${side * 340}px`, '--to': `${side * 172}px` }}>
                  <div className="disc collar" style={{ transform: 'rotateY(90deg)' }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="floor-shadow" />
      </div>

      <div className="splash-txt">
        <div className="splash-title">CARNET <span>MUSCU.</span></div>
        <div className="splash-bar"><div style={{ width: `${pct}%` }} /></div>
        <div className="splash-row">
          <span>{message}</span>
          <b>{pct} %</b>
        </div>
      </div>
    </div>
  );
}
