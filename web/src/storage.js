// Le carnet est gardé dans le navigateur (localStorage), sans compte.
const KEY = 'carnet-muscu-web-v1';
export const EMPTY = { week: 1, sessions: {}, tests: {} };

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : { ...EMPTY };
  } catch {
    return { ...EMPTY };
  }
}

export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
