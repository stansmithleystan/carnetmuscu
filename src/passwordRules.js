// Règles du mot de passe, communes à l'appli et au site (création de compte et changement)
export const PASSWORD_RULES = [
  { label: '8 caractères minimum', missing: 'au moins 8 caractères', test: (p) => p.length >= 8 },
  { label: 'Une majuscule', missing: 'une majuscule', test: (p) => /[A-ZÀ-ÖØ-Þ]/.test(p) },
  { label: 'Un chiffre', missing: 'un chiffre', test: (p) => /\d/.test(p) },
  // tout ce qui n'est ni une lettre, ni un chiffre, ni un espace : ! ? @ # $ % & * - _ . …
  { label: 'Un caractère spécial (! ? @ # …)', missing: 'un caractère spécial', test: (p) => /[^A-Za-z0-9À-ÖØ-öø-ÿ\s]/.test(p) },
];

export const PASSWORD_HINT = '8 caractères, 1 majuscule, 1 chiffre, 1 spécial';

// Message d'erreur en français, ou '' si le mot de passe respecte toutes les règles
export function passwordError(p) {
  const missing = PASSWORD_RULES.filter((r) => !r.test(p)).map((r) => r.missing);
  if (!missing.length) return '';
  const list = missing.length > 1 ? `${missing.slice(0, -1).join(', ')} et ${missing[missing.length - 1]}` : missing[0];
  return `Mot de passe trop faible : il faut ${list}.`;
}

// Refus à la connexion d'un mot de passe qui ne respecte pas les règles (comptes créés avant)
export const LOGIN_WEAK =
  'Ton mot de passe ne respecte pas les nouvelles règles (8 caractères, une majuscule, un chiffre, un caractère spécial). '
  + 'Touche « Mot de passe oublié ? » pour en choisir un nouveau.';

// Message affiché quand une session ouverte avant les nouvelles règles est déconnectée
export const RULES_NOTICE =
  'Les règles du mot de passe ont changé : 8 caractères minimum, avec une majuscule, un chiffre et un caractère spécial. '
  + 'Reconnecte-toi. Si ton mot de passe ne les respecte pas, touche « Mot de passe oublié ? » pour en choisir un nouveau.';
