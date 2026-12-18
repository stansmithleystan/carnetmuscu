// Notifications du repos sur le site.
// Elles ne s'affichent que si la page n'est pas à l'écran (autre onglet, autre appli, téléphone verrouillé).
// Sur iPhone, il faut avoir ajouté le site à l'écran d'accueil (iOS 16.4+), et Safari peut
// endormir la page après un moment en arrière-plan : la notification n'arrive alors qu'au retour.
const TAG = 'repos'; // une seule notification de repos à la fois : chacune remplace la précédente

const supported = () => 'Notification' in window && 'serviceWorker' in navigator;

export function setupNotifications() {
  if (supported()) navigator.serviceWorker.register('./sw.js').catch(() => {});
}

// À appeler pendant un toucher (obligatoire sur iPhone) : demande l'autorisation une seule fois
export function askNotifications() {
  try {
    if (supported() && Notification.permission === 'default') Notification.requestPermission().catch(() => {});
  } catch {
    // ancien navigateur
  }
}

const allowed = () => supported() && Notification.permission === 'granted';

async function registration() {
  try {
    return await navigator.serviceWorker.getRegistration();
  } catch {
    return null;
  }
}

// sound: vibre et sonne (alerte des 10 s, fin du repos) ; sinon silencieuse (décompte)
export async function showRest(title, body, sound = false) {
  if (!allowed()) return;
  const options = {
    body,
    tag: TAG,
    renotify: sound,
    silent: !sound,
    icon: new URL('icon.png', document.baseURI).href,
  };
  try {
    const reg = await registration();
    if (reg) await reg.showNotification(title, options);
    else new Notification(title, options); // ordinateur sans service worker
  } catch {
    // notification refusée par le navigateur : le minuteur à l'écran reste là
  }
}

export async function closeRest() {
  if (!allowed()) return;
  try {
    const reg = await registration();
    (reg ? await reg.getNotifications({ tag: TAG }) : []).forEach((n) => n.close());
  } catch {
    // rien à fermer
  }
}
