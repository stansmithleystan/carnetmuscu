// Messages d'erreur Firebase Auth en français, communs à l'appli et au site
export function messageErreur(code) {
  switch (code) {
    case 'auth/invalid-email': return "L'adresse e-mail n'est pas valide.";
    case 'auth/missing-email': return 'Entre ton adresse e-mail.';
    case 'auth/missing-password': return 'Entre ton mot de passe.';
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
    case 'auth/wrong-password':
    case 'auth/user-not-found': return 'E-mail ou mot de passe incorrect.';
    case 'auth/email-already-in-use': return 'Un compte existe déjà avec cet e-mail. Connecte-toi.';
    case 'auth/weak-password': return 'Mot de passe trop court : 6 caractères minimum.';
    case 'auth/too-many-requests': return 'Trop de tentatives. Réessaie dans quelques minutes.';
    case 'auth/network-request-failed': return 'Pas de connexion internet.';
    case 'auth/operation-not-allowed': return "La connexion par e-mail n'est pas activée dans Firebase.";
    case 'auth/user-disabled': return 'Ce compte a été désactivé.';
    default: return 'Une erreur est survenue. Réessaie.';
  }
}
