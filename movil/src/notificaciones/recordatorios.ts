// RF-07: notificación local 15 minutos antes de cada tarea pendiente con hora.
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { tareasApi } from '../api/servicios';
import { aDate, hoy, sumarDias } from '../utils/fechas';

const CANAL = 'recordatorios';
const DIAS_PROGRAMADOS = 7;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

let version = 0;
let cola: Promise<void> = Promise.resolve();

async function programar(miVersion: number) {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CANAL, {
      name: 'Recordatorios',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const permiso = await Notifications.requestPermissionsAsync();
  if (!permiso.granted) return;

  const fechas = Array.from({ length: DIAS_PROGRAMADOS }, (_, i) => sumarDias(hoy(), i));
  const porDia = await Promise.all(fechas.map((f) => tareasApi.listar(f, 'pendiente')));
  if (miVersion !== version) return;

  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const tarea of porDia.flat()) {
    if (!tarea.hora || !tarea.fecha) continue;
    const momento = new Date(aDate(tarea.fecha, tarea.hora).getTime() - 15 * 60_000);
    if (momento.getTime() <= Date.now()) continue;
    if (miVersion !== version) return;
    await Notifications.scheduleNotificationAsync({
      content: { title: tarea.titulo, body: `Empieza a las ${tarea.hora}` },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: momento, channelId: CANAL },
    });
  }
}

/** Reprograma los recordatorios. Un fallo aquí nunca interrumpe el uso de la app. */
export function sincronizarRecordatorios() {
  const miVersion = ++version;
  cola = cola.then(() => (miVersion === version ? programar(miVersion) : undefined)).catch(() => {});
  return cola;
}

export function cancelarRecordatorios() {
  version++;
  cola = cola.then(() => Notifications.cancelAllScheduledNotificationsAsync()).catch(() => {});
  return cola;
}
