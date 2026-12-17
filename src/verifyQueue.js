// Envoi du mail de confirmation, commun à l'appli et au site.
// Il part depuis l'écran « Vérifie ta boîte mail », qui peut afficher une éventuelle erreur
// (la page de connexion disparaît dès que le compte est créé).

export const SENDER = 'noreply@carnetmuscu-98d5e.firebaseapp.com';

const sentFor = new Set(); // comptes déjà servis pendant cette session

// Vrai pour un compte créé il y a moins de 2 minutes et pas encore servi : envoi automatique
export function shouldAutoSend(user) {
  const created = Date.parse(user?.metadata?.creationTime || '');
  const fresh = !Number.isNaN(created) && Date.now() - created < 2 * 60 * 1000;
  return fresh && !sentFor.has(user.uid);
}

export const markSent = (uid) => sentFor.add(uid);

export const heure = (d = new Date()) => `${d.getHours()} h ${String(d.getMinutes()).padStart(2, '0')}`;
