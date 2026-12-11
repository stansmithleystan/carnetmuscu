# Carnet muscu (React Native, JavaScript)

Ce carnet sert à suivre le programme Push · Pull · Jambes sur 8 semaines. Pour chaque série, tu notes les kg et les reps. Les chiffres de la semaine précédente s'affichent en rappel. L'appli comprend aussi un minuteur de repos qui vibre, une page de progression par exercice et une page pour les tests de fin de cycle.
Tes données sont enregistrées sur le téléphone avec AsyncStorage.

## Installation

Il te faut [Node.js](https://nodejs.org) (version LTS) sur ton ordinateur, et l'appli **Expo Go** sur ton téléphone.

1. Dézippe le dossier, puis ouvre un terminal dedans :
   ```
   cd carnet-muscu
   ```
2. Installe tout d'un coup :
   ```
   npm install
   ```
3. Lance l'appli :
   ```
   npx expo start
   ```
   Scanne ensuite le QR code avec Expo Go (sur iPhone, avec l'appareil photo).

Le projet utilise Expo SDK 58. Si Expo Go te signale une version incompatible, lance `npx expo install --fix`.

## Structure

```
index.js                     point d'entrée Expo
package.json                 dépendances (npm install)
App.js                       état global, sauvegarde automatique, navigation entre les vues
src/data.js                  le programme : séances, exercices, séries, reps, repos, phases, tests
src/storage.js               lecture et écriture des données (AsyncStorage)
src/theme.js                 couleurs, avec thème clair et thème sombre automatiques
src/useRestTimer.js          minuteur de repos et vibration
src/components/Header.js     choix de la vue, de la semaine et de la séance
src/components/SessionView.js  cartes d'exercices de la séance
src/components/SetRow.js     une série : kg, reps, case « faite »
src/components/ProgressView.js meilleure série semaine par semaine
src/components/TestsView.js  tests de la semaine 1 et de la semaine 8
src/components/RestTimerBar.js barre du minuteur en bas de l'écran
```

Pour modifier un exercice, un nombre de séries ou un temps de repos, tout se trouve dans `src/data.js`.
