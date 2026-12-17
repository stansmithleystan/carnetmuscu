// Thème unique, sombre, pensé pour la salle (lisible, contrasté, couleurs vives)
const theme = {
  bg: '#0a0c11',
  bg2: '#11151d',
  card: '#141922',
  card2: '#1b2130',
  ink: '#f3f5f9',
  mute: '#8a93a6',
  line: '#232a38',
  field: '#0d1016',
  ok: '#22d67a',
  accent: '#ff4433',
  accent2: '#ff9a3d',
};

export function useTheme() {
  return theme;
}

// Éclaircit (f > 0) ou assombrit (f < 0) une couleur hexadécimale
export function shade(hex, f) {
  const n = parseInt(hex.slice(1, 7), 16);
  const mix = (c) => Math.round(f < 0 ? c * (1 + f) : c + (255 - c) * f);
  return `#${[n >> 16, (n >> 8) & 255, n & 255].map((c) => mix(c).toString(16).padStart(2, '0')).join('')}`;
}
