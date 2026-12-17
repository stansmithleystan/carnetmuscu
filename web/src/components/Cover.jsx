import { COLORS } from '@shared/data.js';
import { Enter, Plate3D, Press } from './ui';

// Page de couverture : trois disques de fonte qui tournent et flottent en 3D
export default function Cover({ onStart }) {
  return (
    <main className="cover">
      <div className="blob" style={{ background: COLORS.red, top: 40, left: -80 }} />
      <div className="blob" style={{ background: COLORS.blue, top: 260, right: -110 }} />

      <div className="cover-art">
        <Plate3D size={210} color={COLORS.red} duration={9} float={14} tilt={14} style={{ left: -20, top: 0 }} />
        <Plate3D size={160} color={COLORS.blue} duration={12} float={18} tilt={-12} style={{ right: -10, top: 120 }} />
        <Plate3D size={124} color={COLORS.yellow} duration={7} float={10} tilt={24} style={{ left: 80, top: 222 }} />
      </div>

      <div className="cover-body">
        <Enter delay={250}>
          <div className="pills">
            {[['Push', COLORS.red], ['Pull', COLORS.blue], ['Jambes', COLORS.yellow]].map(([label, c]) => (
              <span key={label} className="pill" style={{ borderColor: c }}>
                <i style={{ background: c }} />
                {label}
              </span>
            ))}
            <span className="pill-weeks">8 semaines</span>
          </div>
        </Enter>
        <Enter delay={380}>
          <h1 className="cover-title">
            CARNET
            <br />
            <span>MUSCU.</span>
          </h1>
        </Enter>
        <Enter delay={520}>
          <p className="cover-sub">Note tes séries, suis tes charges semaine après semaine et garde le rythme de tes repos.</p>
        </Enter>
        <Enter delay={680} className="cover-cta">
          <div className="cta-glow" />
          <Press className="cta" onClick={onStart}>
            Commencer <span>→</span>
          </Press>
        </Enter>
      </div>
    </main>
  );
}
