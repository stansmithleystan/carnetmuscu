import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, doc, getDoc, getDocs, setDoc, writeBatch, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { EMPTY, sessionToDb, sessionFromDb, profileToDb, hasData } from './dbFormat';

export { EMPTY };

// Une copie locale (AsyncStorage) permet d'ouvrir l'appli instantanément et de noter hors connexion.
const OLD_LOCAL_KEY = 'carnet-muscu-v1'; // ancienne version 100 % locale
export const LOCAL_UID = 'local'; // carnet noté sans compte, sur ce téléphone
const cacheKey = (uid) => `carnet-muscu-cache-${uid}`;

export async function loadCache(uid) {
  try {
    const raw = await AsyncStorage.getItem(cacheKey(uid));
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : null;
  } catch (e) {
    return null;
  }
}

// Liste de ce qui reste à envoyer en ligne, gardée sur le téléphone :
// si l'appli est fermée avant l'envoi (pas de réseau), rien n'est perdu à la réouverture.
const pendingKey = (uid) => `carnet-muscu-pending-${uid}`;

export async function loadPending(uid) {
  try {
    const raw = await AsyncStorage.getItem(pendingKey(uid));
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export async function savePending(uid, keys) {
  try {
    if (keys.length) await AsyncStorage.setItem(pendingKey(uid), JSON.stringify(keys));
    else await AsyncStorage.removeItem(pendingKey(uid));
  } catch (e) {
    // pas grave : au pire, l'envoi se refera à la prochaine modification
  }
}

export async function saveCache(uid, data) {
  try {
    await AsyncStorage.setItem(cacheKey(uid), JSON.stringify(data));
  } catch (e) {
    // pas grave : Firestore reste la référence
  }
}

// Charge tout le carnet depuis Firestore. Si le compte est vide, reprend le carnet noté
// sur ce téléphone sans compte (une seule fois) pour ne rien perdre.
export async function loadFromFirestore(uid) {
  const userRef = doc(db, 'users', uid);
  const [userSnap, sessionsSnap] = await Promise.all([getDoc(userRef), getDocs(collection(userRef, 'sessions'))]);

  if (!userSnap.exists() && sessionsSnap.empty) {
    const migrated = await migrateLocalData(uid);
    return migrated || { ...EMPTY };
  }

  const u = userSnap.exists() ? userSnap.data() : {};
  const sessions = {};
  sessionsSnap.forEach((s) => {
    sessions[s.id] = sessionFromDb(s.data());
  });
  return { week: u.week || 1, tests: u.tests || {}, sessions };
}

async function readLocal(key) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : null;
  } catch (e) {
    return null;
  }
}

async function migrateLocalData(uid) {
  const keys = [cacheKey(LOCAL_UID), OLD_LOCAL_KEY];
  for (const key of keys) {
    const local = await readLocal(key);
    if (hasData(local)) {
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, 'users', uid), { ...profileToDb(local), updatedAt: serverTimestamp() });
        Object.keys(local.sessions).forEach((k) => {
          batch.set(doc(db, 'users', uid, 'sessions', k), { ...sessionToDb(local.sessions[k]), updatedAt: serverTimestamp() });
        });
        await batch.commit();
        await AsyncStorage.removeItem(key);
        return local;
      } catch (e) {
        return null;
      }
    }
  }
  return null;
}

export function saveSession(uid, key, session) {
  return setDoc(doc(db, 'users', uid, 'sessions', key), { ...sessionToDb(session), updatedAt: serverTimestamp() });
}

export function saveProfile(uid, data) {
  return setDoc(doc(db, 'users', uid), { ...profileToDb(data), updatedAt: serverTimestamp() }, { merge: true });
}
