import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
// Même projet Firebase que l'appli mobile (src/firebaseConfig.js à la racine)
import { firebaseConfig, isFirebaseConfigured } from '@shared/firebaseConfig.js';

export { isFirebaseConfigured };

const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
if (auth) auth.languageCode = 'fr'; // mails (confirmation, mot de passe) en français
