import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// Le programme (src/data.js) et les couleurs (src/theme.js) sont partagés avec l'appli mobile
const shared = fileURLToPath(new URL('../src', import.meta.url));

export default defineConfig(({ command }) => ({
  // Chemins relatifs à la construction : la page marche aussi dans un sous-dossier (GitHub Pages)
  base: command === 'build' ? './' : '/',
  plugins: [react()],
  resolve: { alias: { '@shared': shared } },
  server: { fs: { allow: ['..'] } },
}));
