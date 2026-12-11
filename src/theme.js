import { useColorScheme } from 'react-native';

const light = {
  bg: '#f4f3ef',
  card: '#ffffff',
  ink: '#16181d',
  mute: '#62656d',
  line: '#e2e0da',
  field: '#f7f6f2',
  ok: '#1d8a4e',
  accent: '#e2382b',
};

const dark = {
  bg: '#121418',
  card: '#1c1f25',
  ink: '#eef0f3',
  mute: '#9aa0aa',
  line: '#2c3038',
  field: '#14161b',
  ok: '#43c07a',
  accent: '#e2382b',
};

export function useTheme() {
  return useColorScheme() === 'dark' ? dark : light;
}
