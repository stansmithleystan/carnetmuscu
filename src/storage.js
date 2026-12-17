import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, doc, getDoc, getDocs, setDoc, writeBatch, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

// Organisation dans Firestore (une branche par utilisateur, protégée par les règles) :
//   users/{uid}                     → { week, tests: { dev: ['10','14'], ... } }
//   users/{uid}/sessions/{PA-w3}    → { date: '11/12/2026', sets: { '0': [{ kg, reps, done }, ...] } }
// Une copie locale (AsyncStorage) permet d'ouvrir l'appli instantanément et de noter hors connexion.

export const EMPTY = { week: 1, sessions: {}, tests: {} };
const OLD_LOCAL_KEY = 'carnet-muscu-v1'; // données de l'ancienne version 100 % locale
const cacheKey = (uid) => `carnet-muscu-cache-${uid}`;

// Firestore n'accepte pas les tableaux de tableaux : une série devient un objet { kg, reps, done }
const setToDb = (r) => ({ kg: (r && r[0]) || '', reps: (r && r[1]) || '', done: !!(r && r[2]) });
const setFromDb = (o) => [o?.kg ?? '', o?.reps ?? '', !!o?.done];

function sessionToDb(s) {
  const sets = {};
  Object.keys(s.sets || {}).forEach((i) => {
    sets[i] = (s.sets[i] || []).map(setToDb);
  });
  return { date: s.date || '', sets };
}

function sessionFromDb(d) {
  const sets = {};
  Object.keys(d.sets || {}).forEach((i) => {
    sets[i] = (d.sets[i] || []).map(setFromDb);
  });
  return { date: d.date || '', sets };
}

export async function loadCache(uid) {
  try {
    const raw = await AsyncStorage.getItem(cacheKey(uid));
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : null;
  } catch (e) {
    return null;
  }
}

export async function saveCache(uid, data) {
  try {
    await AsyncStorage.setItem(cacheKey(uid), JSON.stringify(data));
  } catch (e) {
    // pas grave : Firestore reste la référence
  }
}

// Charge tout le carnet depuis Firestore. Si le compte est vide, reprend les données
// de l'ancienne version locale (une seule fois) pour ne rien perdre.
export async function loadFromFirestore(uid) {
  const userRef = doc(db, 'users', uid);
  const [userSnap, sessionsSnap] = await Promise.all([getDoc(userRef), getDocs(collection(userRef, 'sessions'))]);

  if (!userSnap.exists() && sessionsSnap.empty) {
    const migrated = await migrateOldLocalData(uid);
    if (migrated) return migrated;
    return { ...EMPTY };
  }

  const u = userSnap.exists() ? userSnap.data() : {};
  const sessions = {};
  sessionsSnap.forEach((s) => {
    sessions[s.id] = sessionFromDb(s.data());
  });
  return { week: u.week || 1, tests: u.tests || {}, sessions };
}

async function migrateOldLocalData(uid) {
  try {
    const raw = await AsyncStorage.getItem(OLD_LOCAL_KEY);
    if (!raw) return null;
    const old = { ...EMPTY, ...JSON.parse(raw) };
    const keys = Object.keys(old.sessions || {});
    if (!keys.length && !Object.keys(old.tests || {}).length) return null;

    const batch = writeBatch(db);
    batch.set(doc(db, 'users', uid), { week: old.week || 1, tests: old.tests || {}, updatedAt: serverTimestamp() });
    keys.forEach((k) => {
      batch.set(doc(db, 'users', uid, 'sessions', k), { ...sessionToDb(old.sessions[k]), updatedAt: serverTimestamp() });
    });
    await batch.commit();
    await AsyncStorage.removeItem(OLD_LOCAL_KEY);
    return old;
  } catch (e) {
    return null;
  }
}

export function saveSession(uid, key, session) {
  return setDoc(doc(db, 'users', uid, 'sessions', key), { ...sessionToDb(session), updatedAt: serverTimestamp() });
}

export function saveProfile(uid, data) {
  return setDoc(
    doc(db, 'users', uid),
    { week: data.week || 1, tests: data.tests || {}, updatedAt: serverTimestamp() },
    { merge: true },
  );
}
