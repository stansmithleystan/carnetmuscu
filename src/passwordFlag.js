import AsyncStorage from '@react-native-async-storage/async-storage';

// Comptes dont le mot de passe a été vérifié selon les règles actuelles, sur ce téléphone.
// Une session ouverte avant ces règles n'y figure pas : elle est déconnectée une fois,
// et la reconnexion vérifie le mot de passe.
const KEY = 'carnet-muscu-pw-ok';
let cache = null;

async function load() {
  if (!cache) {
    try {
      cache = new Set(JSON.parse((await AsyncStorage.getItem(KEY)) || '[]'));
    } catch {
      cache = new Set();
    }
  }
  return cache;
}

const norm = (email) => (email || '').trim().toLowerCase();

export async function markPasswordOk(email) {
  const set = await load();
  set.add(norm(email));
  try { await AsyncStorage.setItem(KEY, JSON.stringify([...set])); } catch { /* reste en mémoire */ }
}

export async function isPasswordOk(email) {
  return (await load()).has(norm(email));
}
