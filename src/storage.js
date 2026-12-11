import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'carnet-muscu-v1';

// Forme des données :
// { week: 3, sessions: { 'PA-w3': { date: '11/12/2026', sets: { 0: [['22', '8', true], ...] } } }, tests: { dev: ['10', '14'] } }
export const EMPTY = { week: 1, sessions: {}, tests: {} };

export async function loadData() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw);
    return { ...EMPTY, ...parsed };
  } catch (e) {
    return EMPTY;
  }
}

export async function saveData(data) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}
