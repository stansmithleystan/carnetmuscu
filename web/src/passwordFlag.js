// Comptes dont le mot de passe a été vérifié selon les règles actuelles, dans ce navigateur.
// Une session ouverte avant ces règles n'y figure pas : elle est déconnectée une fois,
// et la reconnexion vérifie le mot de passe.
const KEY = 'carnet-muscu-web-pw-ok';
const norm = (email) => (email || '').trim().toLowerCase();

function load() {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) || '[]'));
  } catch {
    return new Set();
  }
}

export function markPasswordOk(email) {
  const set = load();
  set.add(norm(email));
  try { localStorage.setItem(KEY, JSON.stringify([...set])); } catch { /* navigateur privé */ }
}

export const isPasswordOk = (email) => load().has(norm(email));
