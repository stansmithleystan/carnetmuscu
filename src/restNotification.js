import * as Notifications from 'expo-notifications';
import { clockTime, formatRest } from './data';

// Notifications locales du repos : programmées sur le téléphone, elles arrivent
// même si l'iPhone est en veille ou l'appli fermée. Aucun serveur nécessaire.
//   - dès le début du repos : « Repos · exercice — reprise à 14:32:05 », sur l'écran verrouillé
//   - 10 s avant la fin : « Plus que 10 s », qui remplace la précédente
//   - à la fin : « Repos terminé »
const LIVE = 'rest-live'; // décompte puis alerte des 10 s (même identifiant : l'une remplace l'autre)
const END = 'rest-end';
const WARN_BEFORE = 10; // secondes

// Appli ouverte : pas de bannière ni de son, le minuteur à l'écran vibre déjà.
// Le décompte reste quand même dans la liste, pour le voir en verrouillant le téléphone.
Notifications.setNotificationHandler({
  handleNotification: async (n) => ({
    shouldShowBanner: false,
    shouldShowList: n.request.identifier === LIVE,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

let allowed = null;
async function askPermission() {
  if (allowed !== null) return allowed;
  try {
    const current = await Notifications.getPermissionsAsync();
    allowed = current.granted
      || (current.canAskAgain && (await Notifications.requestPermissionsAsync()).granted);
  } catch {
    allowed = false;
  }
  return allowed;
}

// Chaque appel annule le précédent : un ancien appel encore en cours ne programme plus rien
let generation = 0;

async function clear() {
  await Promise.all([LIVE, END].flatMap((id) => [
    Notifications.cancelScheduledNotificationAsync(id).catch(() => {}),
    Notifications.dismissNotificationAsync(id).catch(() => {}),
  ]));
}

// Retire les notifications du repos (programmées et affichées)
export async function cancelRestNotification() {
  generation += 1;
  await clear();
}

// Retire le décompte de l'écran verrouillé (le repos est fini, appli ouverte)
export function dismissRestCountdown() {
  Notifications.dismissNotificationAsync(LIVE).catch(() => {});
}

// Programme les notifications d'un repos qui finit à `end` (timestamp ms), en remplaçant les précédentes
export async function scheduleRestNotification(end, label) {
  const mine = ++generation;
  await clear();
  const seconds = Math.round((end - Date.now()) / 1000);
  if (seconds < 1 || !(await askPermission()) || mine !== generation) return;
  const exercise = label || 'série suivante';
  const at = (s) => ({ type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: s });
  try {
    await Notifications.scheduleNotificationAsync({
      identifier: LIVE,
      content: { title: `Repos · ${exercise}`, body: `Reprise à ${clockTime(end)} (${formatRest(seconds)})`, sound: false },
      trigger: null,
    });
    if (seconds > WARN_BEFORE + 2) {
      await Notifications.scheduleNotificationAsync({
        identifier: LIVE,
        content: { title: `Plus que ${WARN_BEFORE} s ⏱`, body: `Prépare-toi : ${exercise}`, sound: 'default' },
        trigger: at(seconds - WARN_BEFORE),
      });
    }
    await Notifications.scheduleNotificationAsync({
      identifier: END,
      content: {
        title: 'Repos terminé 💪',
        body: label ? `C'est reparti : ${label}` : "C'est reparti pour la série suivante",
        sound: 'default',
      },
      trigger: at(seconds),
    });
  } catch {
    // pas de notification : le minuteur à l'écran reste là
  }
  if (mine !== generation) clear(); // annulé pendant la programmation
}
