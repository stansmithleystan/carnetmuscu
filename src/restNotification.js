import * as Notifications from 'expo-notifications';

// Notification locale de fin de repos : programmée sur le téléphone, elle sonne et vibre
// même si l'iPhone est en veille ou l'appli fermée. Aucun serveur nécessaire.

// Appli ouverte : pas de bannière, le minuteur à l'écran vibre déjà
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: false,
    shouldShowList: false,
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

let scheduled = null;

export async function cancelRestNotification() {
  const id = scheduled;
  scheduled = null;
  if (id) {
    try { await Notifications.cancelScheduledNotificationAsync(id); } catch { /* déjà partie */ }
  }
}

// Programme la notification pour `end` (timestamp ms), en remplaçant la précédente
export async function scheduleRestNotification(end, label) {
  await cancelRestNotification();
  const seconds = Math.round((end - Date.now()) / 1000);
  if (seconds < 1 || !(await askPermission())) return;
  try {
    scheduled = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Repos terminé 💪',
        body: label ? `C'est reparti : ${label}` : "C'est reparti pour la série suivante",
        sound: 'default',
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds },
    });
  } catch {
    scheduled = null;
  }
}
