import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { firebaseConfig } from './firebaseConfig';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// La session reste ouverte entre deux lancements de l'appli
let authInstance;
try {
  authInstance = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
} catch (e) {
  authInstance = getAuth(app); // déjà initialisé (rechargement à chaud)
}

authInstance.languageCode = 'fr'; // mails (confirmation, mot de passe) en français

export const auth = authInstance;
export const db = getFirestore(app);
