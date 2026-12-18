# Carnet muscu

Ce carnet sert à suivre le programme Push · Pull · Jambes sur 8 semaines. Il existe en deux versions qui partagent le même compte et les mêmes données :

- **l'appli iPhone** (React Native + Expo), installée avec AltLoad ;
- **le site** (React + Vite, dossier `web/`), mis en ligne automatiquement sur GitHub Pages.

## Ce que fait l'appli

- **Carnet de séance** : pour chaque série, tu notes les kg et les reps, puis tu coches la série. Les chiffres de la semaine précédente s'affichent en rappel.
- **Minuteur de repos** : il démarre quand tu coches une série, avec le temps de repos prévu pour l'exercice. Le bouton +15 s ajoute du temps.
  - Tu reçois une petite vibration **10 s avant la fin**, puis une vibration et un bip à la fin.
  - Sur l'appli, les **notifications** marchent aussi téléphone verrouillé :
    - le décompte s'affiche sur l'écran verrouillé (« Repos · Squat — reprise à 14:32:05 ») ;
    - une alerte « Plus que 10 s » arrive avant la fin ;
    - une dernière notification « Repos terminé » arrive à la fin.
- **Progression** : la meilleure série de chaque exercice, semaine par semaine.
- **Tests** de la semaine 1 et de la semaine 8.
- **Compte** (e-mail et mot de passe) avec confirmation de l'adresse par mail. La page **Mon compte** permet de changer de mot de passe et de se déconnecter.
  - Le mot de passe doit avoir 8 caractères minimum, avec une majuscule, un chiffre et un caractère spécial.
  - Un compte créé avant ces règles doit choisir un nouveau mot de passe (« Mot de passe oublié ? »).
- **Hors connexion** : tu peux noter sans réseau. Une copie est gardée sur l'appareil, et tout est envoyé dès que possible : au retour du réseau sur le site, et quand tu reviens dans l'appli sur iPhone.

Le programme (séances, exercices, séries, reps, repos, phases, tests) se trouve dans `src/data.js`. Pour modifier un exercice, un nombre de séries ou un temps de repos, c'est là qu'il faut aller : l'appli et le site suivent tous les deux.

## Firebase

Les données sont enregistrées dans **Firebase (Firestore)**, rangées par compte. Le projet Firebase est déjà configuré dans `src/firebaseConfig.js`, qui sert à l'appli **et** au site. Ces valeurs ne sont pas secrètes : la sécurité vient des règles de `firestore.rules`. Avec ces règles, chaque compte ne peut lire et écrire que son propre carnet, et seulement une fois son e-mail confirmé.

Organisation dans Firestore :
```
users/{uid}                    → { week, tests }
users/{uid}/sessions/{PA-w3}   → { date, sets: { '0': [{ kg, reps, done }, …] } }
```

Si tu modifies `firestore.rules`, colle le nouveau contenu dans la console Firebase (Firestore > **Règles** > **Publier**) : le fichier du dépôt n'est pas envoyé automatiquement.

Le mail de confirmation est envoyé par Firebase, en français. Tu peux changer son texte dans **Authentication > Modèles > Validation de l'adresse e-mail**. La première fois, pense à regarder dans les spams.

<details>
<summary>Repartir sur un nouveau projet Firebase</summary>

1. Sur https://console.firebase.google.com, clique sur **Créer un projet**. Google Analytics n'est pas nécessaire.
2. **Authentication** > *Sign-in method* : active **Adresse e-mail/Mot de passe**.
3. **Firestore Database** > Créer une base de données, en mode **production**, région `europe-west`.
4. Firestore > **Règles** : colle le contenu de `firestore.rules`, puis clique sur **Publier**.
5. ⚙️ Paramètres du projet > *Vos applications* > **Web (</>)** : copie les valeurs de `firebaseConfig` dans `src/firebaseConfig.js`.
6. Reconstruis l'appli et pousse le changement sur GitHub pour mettre à jour le site.

Tant que `src/firebaseConfig.js` contient `A_REMPLIR`, l'appli et le site fonctionnent sans compte, avec un carnet gardé sur l'appareil. Ce carnet est recopié dans le compte à la première connexion.
</details>

## Appli iPhone

### Essayer avec Expo Go
Il te faut [Node.js](https://nodejs.org) (version LTS) et l'appli **Expo Go** sur le téléphone.
```
npm install
npx expo start
```
Scanne ensuite le QR code avec l'appareil photo de l'iPhone. Le projet utilise Expo SDK 58 : si Expo Go signale une version incompatible, lance `npx expo install --fix`.

### Installer avec AltLoad (sans App Store)
AltLoad installe un fichier `.ipa` et le signe avec ton Apple ID. Ce fichier doit être construit sur un Mac.

**A. Par GitHub (sans Mac)**
- GitHub construit l'`.ipa` tout seul à chaque push sur `main` qui touche l'appli : `App.js`, `src/`, `assets/`, `app.json`, `package.json`. Un changement qui ne concerne que le site ne lance pas ce build.
- Tu peux aussi le lancer à la main : dans l'onglet **Actions**, ouvre « Build IPA (non signé) », puis clique sur **Run workflow**.
- La construction prend 15 à 30 min. Une fois terminée, ouvre le build, et dans **Artifacts**, télécharge `carnet-muscu-ipa` (un zip qui contient `carnet-muscu.ipa`).

Ce build tourne sur un Mac de GitHub. Sur un dépôt privé, chaque minute Mac compte pour 10 minutes du quota gratuit, alors évite les pushes inutiles.

**B. Avec un Mac (Xcode + CocoaPods)**
```
bash scripts/build-ipa.sh
```
Le fichier se trouve ensuite dans `build/carnet-muscu.ipa`. Le dossier `build/` est ignoré par git.

**Ensuite, sur l'iPhone**
1. Mets `carnet-muscu.ipa` dans l'app **Fichiers** (par AirDrop, iCloud Drive ou mail).
2. Ouvre **AltLoad**, importe l'IPA, connecte-toi avec ton Apple ID, puis lance l'installation.
3. Va dans Réglages > Général > VPN et gestion de l'appareil, touche ton Apple ID, puis **Faire confiance**.
4. Si iOS le demande, active le **Mode développeur** dans Réglages > Confidentialité et sécurité, puis redémarre.
5. Au premier repos, **accepte les notifications** : sans elles, tu n'auras ni décompte, ni alerte des 10 s, ni fin de repos téléphone verrouillé. Si tu les as refusées, tu peux les réactiver dans Réglages > Notifications > Carnet muscu.

Avec un Apple ID gratuit, l'appli expire au bout de 7 jours : il faut la rafraîchir dans AltLoad. Tes données restent dans ton compte, même si tu désinstalles l'appli.

## Site (dossier `web/`)

Le site est mis en ligne automatiquement sur **GitHub Pages** à chaque push sur `main` qui touche `web/` ou un fichier partagé de `src/`. Il reprend le programme, les règles du mot de passe et le format des données de l'appli, grâce à l'alias `@shared` qui pointe vers `src/`.

```bash
cd web
npm install
npm run dev      # http://localhost:5173 (et l'adresse réseau affichée, pour l'ouvrir sur le téléphone)
npm run build    # version à mettre en ligne, dans web/dist
```

**Notifications sur le site** : l'autorisation est demandée la première fois que tu coches une série. Les notifications ne s'affichent que si la page n'est pas à l'écran.
- Sur iPhone, il faut d'abord **ajouter le site à l'écran d'accueil** (Partager > Sur l'écran d'accueil, iOS 16.4 ou plus récent).
- Même comme ça, iOS peut endormir la page peu après que tu la quittes : la notification arrive alors en retard. Pour être prévenu téléphone verrouillé, l'appli reste la solution fiable.

## Structure

```
App.js                         appli : état, synchronisation, enchaînement des écrans
index.js, app.json             point d'entrée et configuration Expo
src/data.js                    le programme (partagé avec le site)
src/dbFormat.js                format des données en ligne et fusion des saisies (partagé)
src/passwordRules.js           règles du mot de passe (partagé)
src/authMessages.js            messages d'erreur de connexion en français (partagé)
src/verifyQueue.js             envoi du mail de confirmation (partagé)
src/theme.js                   couleurs du thème sombre (partagé)
src/firebaseConfig.js          configuration Firebase (partagée)
src/firebase.js                connexion à Firebase (Auth + Firestore)
src/storage.js                 lecture et écriture dans Firestore, copie locale, envois en attente
src/passwordFlag.js            comptes dont le mot de passe respecte les règles, sur ce téléphone
src/useRestTimer.js            minuteur de repos et vibrations
src/restNotification.js        notifications du repos (décompte, 10 s, fin)
src/anim.js                    animations, boutons et retour haptique
src/components/                écrans de l'appli : couverture, connexion, confirmation d'e-mail,
                               séance, progression, tests, minuteur, Mon compte…

web/src/App.jsx                site : même rôle que App.js
web/src/storage.js             copie dans le navigateur (localStorage) et Firestore
web/src/useRestTimer.js        minuteur, bip et vibrations
web/src/notify.js              notifications du repos sur le site
web/src/components/            écrans du site (mêmes que l'appli)
web/public/sw.js               service worker, seulement pour les notifications (pas de cache)
web/public/manifest.webmanifest  pour l'ajout à l'écran d'accueil

firestore.rules                règles de sécurité à coller dans la console Firebase
scripts/build-ipa.sh           construction de l'.ipa sur un Mac
.github/workflows/build-ios.yml  build de l'.ipa sur GitHub
.github/workflows/pages.yml    mise en ligne du site sur GitHub Pages
```
