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
    case 'auth/weak-password':
    case 'auth/password-does-not-meet-requirements':
      return 'Mot de passe trop faible : 8 caractères minimum, avec une majuscule, un chiffre et un caractère spécial.';
    case 'auth/too-many-requests': return 'Trop de tentatives. Réessaie dans quelques minutes.';
    case 'auth/network-request-failed': return 'Pas de connexion internet.';
    case 'auth/operation-not-allowed': return "La connexion par e-mail n'est pas activée dans Firebase.";
    case 'auth/user-disabled': return 'Ce compte a été désactivé.';
    case 'auth/requires-recent-login': return 'Pour des raisons de sécurité, reconnecte-toi puis réessaie.';
    case 'auth/user-mismatch':
    case 'auth/user-token-expired': return 'Ta session a expiré : reconnecte-toi.';
    default: return 'Une erreur est survenue. Réessaie.';
  }
}

// Pour le changement de mot de passe, une erreur d'identifiants vient du mot de passe actuel
export function messageChangement(code) {
  if (['auth/invalid-credential', 'auth/invalid-login-credentials', 'auth/wrong-password'].includes(code)) {
    return 'Mot de passe actuel incorrect.';
  }
  return messageErreur(code);
}
