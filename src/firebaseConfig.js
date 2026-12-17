// Configuration du projet Firebase « carnetmuscu » (appli mobile et site).
// Ces valeurs ne sont pas secrètes : la sécurité vient des règles Firestore (firestore.rules).

export const firebaseConfig = {
  apiKey: 'AIzaSyDyxDaVqtY98X55T3IYvmhbFQRDoshmRCg',
  authDomain: 'carnetmuscu-98d5e.firebaseapp.com',
  projectId: 'carnetmuscu-98d5e',
  storageBucket: 'carnetmuscu-98d5e.firebasestorage.app',
  messagingSenderId: '620237659071',
  appId: '1:620237659071:web:af3fbafdf8fd89351a5f0a',
};

export const isFirebaseConfigured = !String(firebaseConfig.apiKey).startsWith('A_REMPLIR');
