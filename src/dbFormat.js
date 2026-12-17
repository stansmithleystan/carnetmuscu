// Format des données, commun à l'appli mobile et au site (aucune dépendance).
// Organisation dans Firestore (une branche par compte, protégée par les règles) :
//   users/{uid}                     → { week, tests: { dev: ['10','14'], ... } }
//   users/{uid}/sessions/{PA-w3}    → { date: '11/12/2026', sets: { '0': [{ kg, reps, done }, ...] } }

export const EMPTY = { week: 1, sessions: {}, tests: {} };

// Firestore n'accepte pas les tableaux de tableaux : une série devient un objet { kg, reps, done }
const setToDb = (r) => ({ kg: (r && r[0]) || '', reps: (r && r[1]) || '', done: !!(r && r[2]) });
const setFromDb = (o) => [o?.kg ?? '', o?.reps ?? '', !!o?.done];

export function sessionToDb(s) {
  const sets = {};
  Object.keys(s.sets || {}).forEach((i) => {
    sets[i] = (s.sets[i] || []).map(setToDb);
  });
  return { date: s.date || '', sets };
}

export function sessionFromDb(d) {
  const sets = {};
  Object.keys(d.sets || {}).forEach((i) => {
    sets[i] = (d.sets[i] || []).map(setFromDb);
  });
  return { date: d.date || '', sets };
}

export const profileToDb = (data) => ({ week: data.week || 1, tests: data.tests || {} });

// Vrai si le carnet contient au moins une donnée
export const hasData = (data) => !!data
  && (Object.keys(data.sessions || {}).length > 0 || Object.keys(data.tests || {}).length > 0);

// Fusionne les modifications faites pendant le chargement (clés « sales ») dans la version en ligne
export const PROFILE = '__profile__';
export function mergeDirty(remote, local, dirtyKeys) {
  const merged = { ...remote, sessions: { ...remote.sessions } };
  dirtyKeys.forEach((k) => {
    if (k === PROFILE) { merged.week = local.week; merged.tests = local.tests; }
    else if (local.sessions[k]) merged.sessions[k] = local.sessions[k];
  });
  return merged;
}

// Ce qu'on envoie pour une clé « sale » : la séance, ou la semaine + les tests.
// Les mises à jour sont immuables : si la référence n'a pas changé, rien n'a été modifié pendant l'envoi.
export const snapshotOf = (data, key) => (key === PROFILE ? [data.week, data.tests] : data.sessions[key]);
export const unchangedSince = (data, key, snap) => (key === PROFILE
  ? data.week === snap[0] && data.tests === snap[1]
  : data.sessions[key] === snap);
