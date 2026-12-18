// Programme complet Push · Pull · Jambes — 8 semaines
// Chaque exercice : [nom, séries, reps visées, repos en secondes, conseil, +1 série en semaines 7-8 ?]

export const COLORS = {
  red: '#ff4433',
  blue: '#3b82ff',
  yellow: '#ffb020',
  green: '#22d67a',
};

export const SEANCES = [
  {
    id: 'PA', name: 'Push A', tag: 'Force', color: COLORS.red, day: 1,
    exercises: [
      ['Développé couché haltères, prise neutre', 4, '8', 150, 'Descente 3 s, haltères alignés au-dessus des pecs'],
      ['Développé incliné haltères 30°', 3, '8-10', 120, "Angle bas : c'est ce qui remplit le haut"],
      ['Dips sur parallèles, buste incliné', 3, '8', 120, 'Avec élastique si tu ne montes pas 8 reps'],
      ['Élévations latérales poulie basse', 3, '12', 75, 'Unilatéral, bras légèrement en arrière du corps'],
      ['Développé militaire assis haltères', 3, '8-10', 120, 'Coudes sous les poignets'],
      ['Extension triceps corde à la poulie', 3, '10-12', 60, "Coudes fixes, seul l'avant-bras bouge"],
    ],
  },
  {
    id: 'LA', name: 'Pull A', tag: 'Force', color: COLORS.blue, day: 2,
    exercises: [
      ['Tractions (ou tirage vertical poulie)', 4, '6-8', 150, 'Prise large, descente complète, buste fixe', true],
      ['Rowing barre, buste à 45°', 4, '8', 150, 'Vers le nombril, dos plat, aucune rotation', true],
      ['Tirage horizontal poulie basse', 3, '10', 120, 'Prise neutre, omoplates serrées 1 s', true],
      ['Rowing haltère unilatéral', 3, '10-12 / bras', 75, 'Tire le coude vers la hanche', true],
      ['Face pull à la corde', 3, '15', 45, 'Vers le visage, coudes hauts, charge légère'],
      ['Curl barre EZ (ou haltères)', 4, '8-10', 60, 'Coudes fixes contre le buste'],
      ['Curl marteau incliné', 3, '10-12', 45, 'Bras derrière le corps, cible le brachial'],
    ],
  },
  {
    id: 'JA', name: 'Jambes A', tag: 'Force', color: COLORS.yellow, day: 4,
    exercises: [
      ['Squat barre (ou squat avant / hack squat)', 5, '5-8', 180, 'Descente contrôlée, profondeur complète'],
      ['Presse à cuisses', 4, '10-12', 120, 'Pieds au milieu, pas de verrouillage brutal'],
      ['Fentes marchées haltères', 3, '10-12 / jambe', 90, 'Pas long, genou arrière vers le sol'],
      ['Leg extension', 3, '12-15', 60, 'Contraction tenue 1 s, descente lente'],
      ['Soulevé de terre roumain', 3, '8-10', 120, 'Bassin en arrière, dos plat'],
      ['Leg curl (ou SDT jambes tendues)', 3, '10-12', 75, 'Amplitude complète'],
      ['Extensions lombaires au banc', 3, '12-15', 45, 'Lent, sans hyperextension'],
    ],
  },
  {
    id: 'PB', name: 'Push B', tag: 'Volume', color: COLORS.red, day: 5,
    exercises: [
      ['Écarté haltères sur banc plat', 4, '12-15', 60, 'Coudes fléchis et fixes, descente lente', true],
      ['Pec deck ou écarté à la poulie', 3, '15', 60, 'Serre 1 s en fin de mouvement', true],
      ['Développé épaules machine', 4, '12', 75, 'Trajectoire guidée'],
      ['Élévations latérales haltères', 4, '15', 45, "Jusqu'à l'horizontale, pas plus haut"],
      ["Oiseau (arrière d'épaule)", 3, '15', 45, 'Buste appuyé sur banc incliné'],
      ['Barre au front ou extension haltère', 3, '12', 60, 'Amplitude complète, coudes serrés'],
      ['Extension triceps poulie corde', 3, '15-20', 45, 'Écarte la corde en fin de mouvement'],
      ['Pompes prise serrée (finisher)', 2, 'max −1', 90, "Jusqu'à 1 rep de l'échec"],
    ],
  },
  {
    id: 'LB', name: 'Pull B', tag: 'Volume', color: COLORS.blue, day: 6,
    exercises: [
      ['Tirage vertical prise serrée neutre', 4, '12-15', 60, 'Coudes vers les poches', true],
      ['Tirage bras tendus à la poulie', 3, '15', 60, "Seule l'épaule bouge", true],
      ['Rowing machine ou poulie assise', 4, '12', 75, 'Trajectoire guidée', true],
      ["Oiseau (arrière d'épaule)", 3, '15', 45, 'Coudes qui mènent'],
      ['Face pull à la corde', 3, '20', 45, 'Série longue, coudes toujours hauts'],
      ['Curl incliné haltères', 3, '12', 45, 'Banc à 45°, étirement complet'],
      ['Curl pupitre ou concentration', 3, '15', 45, 'Contraction tenue 1 s'],
      ['Shrugs haltères', 3, '15', 45, 'Montée verticale, pause en haut'],
    ],
  },
  {
    id: 'JB', name: 'Jambes B', tag: 'Volume', color: COLORS.yellow, day: 0,
    exercises: [
      ['Presse à cuisses pieds hauts', 4, '12-15', 90, 'Cible chaîne postérieure et fessiers'],
      ['Soulevé de terre roumain haltères', 4, '10-12', 90, 'Étirement complet, dos plat'],
      ['Leg curl allongé', 4, '12-15', 60, 'Sans élan, orteils non pointés'],
      ['Hip thrust ou pont fessier chargé', 3, '12-15', 60, 'Pause 1 s en haut'],
      ['Abducteur ou écarté jambe poulie', 3, '15-20', 45, 'Lent, moyen fessier'],
      ['Mollets debout à la machine', 4, '12-15', 45, 'Pause en bas et en haut, jamais de rebond', true],
      ['Mollets assis (ou à la presse)', 3, '15-20', 45, 'Genou fléchi : cible le soléaire', true],
    ],
  },
];

export const PHASES = [
  '',
  'Apprentissage · 50-60 % · 2 à 3 séries lentes',
  'Apprentissage · 50-60 % · 2 à 3 séries lentes',
  'Progression · 70-80 % · +1 à 2,5 kg possible',
  'Progression · 70-80 % · +1 à 2,5 kg possible',
  'Progression · 70-80 % · +1 à 2,5 kg possible',
  'Décharge · 60 % · 2 séries par exercice',
  'Consolidation · 80-85 % · +1 série écartés, tirages, mollets',
  'Consolidation · 80-85 % · +1 série écartés, tirages, mollets',
];

export const WEEKS = [1, 2, 3, 4, 5, 6, 7, 8];

export const TESTS = [
  { id: 'dev', name: 'Développé haltères', measure: 'Reps à charge identique', goal: '+3 à 5 reps', percent: false },
  { id: 'trac', name: 'Tractions propres', measure: 'Reps max au poids du corps', goal: '+2 à 3 reps', percent: false },
  { id: 'squat', name: 'Squat ou presse', measure: 'Charge pour 5 reps (kg)', goal: '+15 à 20 %', percent: true },
];

// Séance prévue selon le jour (mercredi = repos → on propose Push A)
export function seanceDuJour() {
  const d = new Date().getDay();
  return (SEANCES.find((s) => s.day === d) || SEANCES[0]).id;
}

export const sessionKey = (seanceId, week) => `${seanceId}-w${week}`;

export function nbSeries(exercise, week) {
  return exercise[1] + (exercise[5] && week >= 7 ? 1 : 0);
}

export function toNumber(v) {
  const n = parseFloat(String(v ?? '').replace(',', '.'));
  return Number.isNaN(n) ? null : n;
}

export function formatRest(sec) {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

// Heure d'un instant (timestamp ms) : « 14:32:05 », pour la reprise après le repos
export function clockTime(ts) {
  const d = new Date(ts);
  return [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':');
}

export function todayFr() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}
