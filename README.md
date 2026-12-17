# Carnet muscu (React Native, JavaScript)

Ce carnet sert à suivre le programme Push · Pull · Jambes sur 8 semaines. Pour chaque série, tu notes les kg et les reps. Les chiffres de la semaine précédente s'affichent en rappel. L'appli comprend aussi un minuteur de repos qui vibre, une page de progression par exercice et une page pour les tests de fin de cycle.
L'appli s'ouvre sur une page de couverture, puis sur une page de connexion (e-mail et mot de passe). À la création d'un compte, un **mail de confirmation** est envoyé : le carnet ne s'ouvre qu'une fois le lien cliqué. Tes données sont enregistrées dans **Firebase (Firestore)**, rangées par compte, et le même compte fonctionne sur l'appli et sur le site. Une copie locale permet de noter même sans réseau : tout est envoyé dès que la connexion revient.

Tant que `src/firebaseConfig.js` n'est pas rempli, l'appli et le site fonctionnent sans compte : le carnet reste sur l'appareil. Il est recopié dans ton compte à ta première connexion.

## Configurer Firebase (une seule fois, ~10 min)

1. Va sur https://console.firebase.google.com et clique sur **Créer un projet**. Google Analytics n'est pas nécessaire.
2. **Authentication** > Commencer > onglet *Sign-in method* : active **Adresse e-mail/Mot de passe**.
3. **Firestore Database** > Créer une base de données, en mode **production**, région `europe-west`.
4. Firestore > onglet **Règles** : remplace le contenu par celui du fichier `firestore.rules` de ce dossier, puis clique sur **Publier**. Chaque compte ne pourra lire et écrire que son propre carnet.
5. ⚙️ Paramètres du projet > Général > *Vos applications* > icône **Web (</>)** : donne-lui un nom, puis copie l'objet `firebaseConfig` et colle ses valeurs dans `src/firebaseConfig.js`. Ce fichier sert à l'appli **et** au site. Ces valeurs ne sont pas secrètes : la sécurité vient des règles de l'étape 4.
6. Reconstruis l'appli (voir plus bas) et réinstalle-la sur l'iPhone. Pour le site, envoie le changement sur GitHub : il se met à jour tout seul.

Le mail de confirmation est envoyé par Firebase, en français. Tu peux changer son texte ou l'adresse d'expédition dans **Authentication > Modèles > Validation de l'adresse e-mail**. Pense à regarder dans les spams la première fois.

Si tu avais déjà des séances notées sans compte, elles sont envoyées automatiquement sur ton compte à la première connexion.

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
src/firebaseConfig.js        ta configuration Firebase (à remplir)
src/firebase.js              connexion à Firebase (Auth + Firestore)
src/storage.js               lecture et écriture dans Firestore + copie locale
src/components/CoverScreen.js  page de couverture
src/components/LoginScreen.js  connexion, création de compte, mot de passe oublié
src/components/VerifyEmailScreen.js  « Vérifie ta boîte mail » tant que l'adresse n'est pas confirmée
src/dbFormat.js              format des données en ligne (commun à l'appli et au site)
src/authMessages.js          messages d'erreur de connexion en français (communs)
firestore.rules              règles de sécurité à coller dans la console Firebase
src/theme.js                 couleurs du thème sombre
src/useRestTimer.js          minuteur de repos et vibration
src/components/Header.js     choix de la vue, de la semaine et de la séance
src/components/SessionView.js  cartes d'exercices de la séance
src/components/SetRow.js     une série : kg, reps, case « faite »
src/components/ProgressView.js meilleure série semaine par semaine
src/components/TestsView.js  tests de la semaine 1 et de la semaine 8
src/components/RestTimerBar.js barre du minuteur en bas de l'écran
```

Pour modifier un exercice, un nombre de séries ou un temps de repos, tout se trouve dans `src/data.js`.

## Installer sur iPhone avec AltLoad (sans App Store)

AltLoad installe un fichier `.ipa` et le signe avec ton Apple ID. Ce fichier doit être construit sur un Mac. Il y a deux façons de faire.

### A. Sans Mac : GitHub le construit pour toi (gratuit)
1. Crée un dépôt **privé** sur github.com et envoie-y ce dossier, en gardant le dossier caché `.github` (sans `node_modules`).
2. Dans le dépôt, onglet **Actions**, ouvre « Build IPA (non signé) » et clique sur **Run workflow**. La construction prend 15 à 30 min.
3. Ouvre le build une fois terminé. En bas, dans **Artifacts**, télécharge `carnet-muscu-ipa`. C'est un zip qui contient `carnet-muscu.ipa`.

### B. Avec un Mac (Xcode + CocoaPods)
```
bash scripts/build-ipa.sh
```
Le fichier se trouve ensuite dans `build/carnet-muscu.ipa`.

### Ensuite, sur l'iPhone
1. Mets `carnet-muscu.ipa` dans l'app **Fichiers**, par AirDrop, iCloud Drive ou par mail.
2. Ouvre **AltLoad**, importe l'IPA et connecte-toi avec ton Apple ID, puis lance l'installation.
3. Va dans Réglages > Général > VPN et gestion de l'appareil, touche ton Apple ID, puis **Faire confiance**.
4. Si iOS le demande, active le **Mode développeur** dans Réglages > Confidentialité et sécurité, puis redémarre.

Avec un Apple ID gratuit, l'appli expire au bout de 7 jours : il faut la rafraîchir dans AltLoad. Tes données sont conservées tant que tu ne désinstalles pas l'appli.

## Version web (React + Vite, sans Expo)

Le dossier `web/` contient une version web pensée d'abord pour le téléphone. Elle reprend le même programme (`src/data.js`) et garde le carnet dans le navigateur, sans compte.

```bash
cd web
npm install
npm run dev      # http://localhost:5173 (et l'adresse réseau affichée, pour l'ouvrir sur ton téléphone)
npm run build    # version à mettre en ligne, dans web/dist
```
