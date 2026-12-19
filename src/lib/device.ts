import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { Alert, Platform } from 'react-native';

import type { ChapterEvent } from '@/data/calendar';

export const haptic = {
  tap: () => Platform.OS !== 'web' && Haptics.selectionAsync().catch(() => {}),
  success: () => Platform.OS !== 'web' && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}),
  error: () => Platform.OS !== 'web' && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {}),
  heavy: () => Platform.OS !== 'web' && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {}),
};

let handlerSet = false;
function ensureHandler() {
  if (handlerSet || Platform.OS === 'web') return;
  handlerSet = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

async function ensurePermission() {
  if (Platform.OS === 'web') return false;
  ensureHandler();
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Chapter reminders',
      // eslint-disable-next-line import/namespace
      importance: Notifications.AndroidImportance.HIGH,
      lightColor: '#DA291C',
    });
  }
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

/** Schedule a local reminder: 1 hour before timed events, 8 AM the day before all-day events. */
export async function scheduleReminder(ev: ChapterEvent): Promise<string | null> {
  try {
    if (!(await ensurePermission())) return null;
    const start = new Date(ev.start);
    let fire: Date;
    if (ev.allDay) {
      fire = new Date(start);
      fire.setDate(fire.getDate() - 1);
      fire.setHours(8, 0, 0, 0);
    } else {
      fire = new Date(start.getTime() - 60 * 60 * 1000);
    }
    if (fire.getTime() <= Date.now()) fire = new Date(Date.now() + 5000);
    return await Notifications.scheduleNotificationAsync({
      content: {
        title: ev.allDay ? `Tomorrow: ${ev.title}` : `In 1 hour: ${ev.title}`,
        body: ev.location ? `📍 ${ev.location}` : 'CATA SkillsUSA',
        data: { eventId: ev.id },
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: fire, channelId: 'reminders' },
    });
  } catch {
    return null;
  }
}

export async function cancelReminder(id: string) {
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {}
}

/** Cross-platform destructive confirm (Alert buttons are a no-op on web). */
export function confirmAction(title: string, message: string, onConfirm: () => void, confirmLabel = 'Delete') {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}

export function notify(title: string, message: string) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') window.alert(`${title}\n\n${message}`);
    return;
  }
  Alert.alert(title, message);
}
