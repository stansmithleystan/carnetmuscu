import { collection, doc, getDoc, getDocs, setDoc, writeBatch, serverTimestamp } from 'firebase/firestore';
import { EMPTY, sessionToDb, sessionFromDb, profileToDb, hasData } from '@shared/dbFormat.js';
import { db } from './firebase';

export { EMPTY };

// Copie dans le navigateur (localStorage) : ouverture instantanée et saisie hors connexion.
export const LOCAL_UID = 'local'; // carnet noté sans compte
const OLD_KEY = 'carnet-muscu-web-v1'; // première version du site, sans compte
const cacheKey = (uid) => (uid === LOCAL_UID ? OLD_KEY : `carnet-muscu-web-cache-${uid}`);

function read(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : null;
  } catch {
    return null;
  }
}

export const loadCache = (uid) => read(cacheKey(uid));

export function saveCache(uid, data) {
  try {
    localStorage.setItem(cacheKey(uid), JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

// Charge le carnet en ligne. Si le compte est vide, reprend le carnet noté sans compte
// dans ce navigateur (une seule fois) pour ne rien perdre.
export async function loadRemote(uid) {
  const userRef = doc(db, 'users', uid);
  const [userSnap, sessionsSnap] = await Promise.all([getDoc(userRef), getDocs(collection(userRef, 'sessions'))]);

  if (!userSnap.exists() && sessionsSnap.empty) {
    const local = read(OLD_KEY);
    if (hasData(local)) {
      const batch = writeBatch(db);
      batch.set(userRef, { ...profileToDb(local), updatedAt: serverTimestamp() });
      Object.keys(local.sessions).forEach((k) => {
        batch.set(doc(db, 'users', uid, 'sessions', k), { ...sessionToDb(local.sessions[k]), updatedAt: serverTimestamp() });
      });
      await batch.commit();
      localStorage.removeItem(OLD_KEY);
      return local;
    }
    return { ...EMPTY };
  }

  const u = userSnap.exists() ? userSnap.data() : {};
  const sessions = {};
  sessionsSnap.forEach((s) => {
    sessions[s.id] = sessionFromDb(s.data());
  });
  return { week: u.week || 1, tests: u.tests || {}, sessions };
}

export function saveSession(uid, key, session) {
  return setDoc(doc(db, 'users', uid, 'sessions', key), { ...sessionToDb(session), updatedAt: serverTimestamp() });
}

export function saveProfile(uid, data) {
  return setDoc(doc(db, 'users', uid), { ...profileToDb(data), updatedAt: serverTimestamp() }, { merge: true });
}
