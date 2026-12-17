// ⚠️ À REMPLIR avec la configuration de TON projet Firebase.
// Console Firebase > ⚙️ Paramètres du projet > Général > « Vos applications »
// > ajoute une application Web (</>) > copie l'objet firebaseConfig ici.
// Ces valeurs ne sont pas secrètes : la sécurité vient des règles Firestore (firestore.rules).

export const firebaseConfig = {
  apiKey: 'A_REMPLIR',
  authDomain: 'A_REMPLIR.firebaseapp.com',
  projectId: 'A_REMPLIR',
  storageBucket: 'A_REMPLIR.firebasestorage.app',
  messagingSenderId: 'A_REMPLIR',
  appId: 'A_REMPLIR',
};

export const isFirebaseConfigured = !String(firebaseConfig.apiKey).startsWith('A_REMPLIR');
