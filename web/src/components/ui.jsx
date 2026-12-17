import { useEffect, useRef, useState } from 'react';
import { shade } from '@shared/theme.js';
import { vibrate } from '../useRestTimer';

export const tap = () => vibrate(8);

// Bouton qui s'enfonce en 3D du côté où on appuie
export function Press({ className = '', style, onClick, children, depth = 9, ...rest }) {
  const ref = useRef(null);
  const down = (e) => {
    const r = ref.current.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
    const y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    ref.current.style.setProperty('--ry', `${x * depth}deg`);
    ref.current.style.setProperty('--rx', `${-y * depth}deg`);
    ref.current.dataset.pressed = 'true';
  };
  const up = () => { if (ref.current) ref.current.dataset.pressed = 'false'; };

  return (
    <button
      type="button"
      ref={ref}
      className={`press ${className}`}
      style={style}
      onPointerDown={down}
      onPointerUp={up}
      onPointerLeave={up}
      onPointerCancel={up}
      onClick={(e) => { tap(); if (onClick) onClick(e); }}
      {...rest}
    >
      {children}
    </button>
  );
}

// Apparition en 3D : la carte bascule vers l'avant (card) ou tourne comme une page (page)
export function Enter({ delay = 0, variant = 'card', className = '', style, children }) {
  return (
    <div className={`enter enter-${variant} ${className}`} style={{ animationDelay: `${delay}ms`, ...style }}>
      {children}
    </div>
  );
}

// Barre qui se remplit avec un ressort
export function GrowBar({ value, colors, height = 8, delay = 0, track = 'rgba(255,255,255,0.16)', className = '' }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(value));
    return () => cancelAnimationFrame(id);
  }, [value]);
  return (
    <div className={`grow ${className}`} style={{ height, background: track }}>
      <div
        className="grow-fill"
        style={{ width: `${Math.min(1, shown) * 100}%`, background: `linear-gradient(90deg, ${colors[0]}, ${colors[1]})`, transitionDelay: `${delay}ms` }}
      />
    </div>
  );
}

// Disque de fonte en vraie 3D : faces avant et arrière, et des couches pour l'épaisseur
export function Plate3D({ size, color, duration = 8, tilt = 16, float = 0, layers = 9, className = '', style }) {
  const depth = size * 0.12;
  const edge = shade(color, -0.5);
  const face = (back) => (
    <div
      className="plate-face"
      style={{ background: color, transform: back ? `translateZ(${-depth / 2}px) rotateY(180deg)` : `translateZ(${depth / 2}px)` }}
    >
      <div className="plate-ring" style={{ width: '74%', height: '74%' }} />
      <div className="plate-ring" style={{ width: '46%', height: '46%', opacity: 0.6 }} />
      <div className="plate-shine" />
      <div className="plate-hub" style={{ width: size * 0.2, height: size * 0.2 }}>
        <div className="plate-hole" />
      </div>
    </div>
  );

  return (
    <div
      className={`plate ${className}`}
      style={{ width: size, height: size, '--float': `${-float}px`, animationDuration: `${2.6 + duration / 4}s`, ...style }}
      aria-hidden="true"
    >
      <div className="plate-tilt" style={{ transform: `rotateX(${tilt}deg)` }}>
        <div className="plate-spin" style={{ animationDuration: `${duration}s` }}>
          {Array.from({ length: layers }).map((_, k) => (
            <div
              key={k}
              className="plate-layer"
              style={{ background: shade(edge, (k / layers) * 0.25), transform: `translateZ(${-depth / 2 + (depth * (k + 1)) / (layers + 1)}px)` }}
            />
          ))}
          {face(false)}
          {face(true)}
        </div>
      </div>
    </div>
  );
}

// Grande carte colorée en haut de chaque vue
export function Hero({ color, kicker, title, subtitle, right, children }) {
  return (
    <Enter className="hero-wrap" style={{ '--c': color, '--c2': shade(color, -0.62), '--glow': `${color}73` }}>
      <div className="hero">
        <Plate3D size={170} color={shade(color, 0.2)} duration={14} layers={5} className="hero-plate" />
        <div className="hero-row">
          <div className="hero-txt">
            {kicker ? <div className="kicker">{kicker}</div> : null}
            <h1 className="hero-title">{title}</h1>
            {subtitle ? <p className="hero-sub">{subtitle}</p> : null}
          </div>
          {right}
        </div>
        {children}
      </div>
    </Enter>
  );
}
