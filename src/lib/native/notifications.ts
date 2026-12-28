import { LocalNotifications } from "@capacitor/local-notifications";
import type { CalendarSystem } from "@/lib/calendar-engine";
import { t, type Locale } from "@/i18n";
import type { UserEvent } from "@/lib/db/schema";
import { buildReminderTriggers } from "./reminder-triggers";

const CHANNEL_ID = "event_reminders";
/** Created in English by the plugin on every launch; this app never uses it. */
const PLUGIN_DEFAULT_CHANNEL_ID = "default";

/**
 * Ask only while the user has not answered yet, so a refusal is not met with
 * another dialog on every launch.
 */
async function ensureNotificationPermission(): Promise<boolean> {
  let { display } = await LocalNotifications.checkPermissions();
  if (display === "prompt") {
    ({ display } = await LocalNotifications.requestPermissions());
  }
  return display === "granted";
}

async function canUseExactAlarms(): Promise<boolean> {
  const { exact_alarm } = await LocalNotifications.checkExactNotificationSetting();
  return exact_alarm === "granted";
}

let scheduledKey: string | null = null;

/**
 * Replace all pending reminders with the upcoming ones. Alarms survive a reboot
 * through the plugin's boot receiver. Calls must not overlap (see bootstrap).
 */
export async function refreshAndroidReminders(
  events: UserEvent[],
  system: CalendarSystem,
  locale: Locale,
): Promise<void> {
  await LocalNotifications.deleteChannel({ id: PLUGIN_DEFAULT_CHANNEL_ID });

  const triggers = buildReminderTriggers(events, system);
  const permitted = triggers.length > 0 && (await ensureNotificationPermission());
  const exact = permitted && (await canUseExactAlarms());
  const key = JSON.stringify([
    locale,
    permitted,
    exact,
    triggers.map((tr) => [tr.id, tr.title, tr.at.getTime()]),
  ]);
  if (key === scheduledKey) return;
  scheduledKey = null;

  const pending = await LocalNotifications.getPending();
  if (pending.notifications.length > 0) {
    await LocalNotifications.cancel({
      notifications: pending.notifications.map((n) => ({ id: n.id })),
    });
  }

  if (permitted) {
    await LocalNotifications.createChannel({
      id: CHANNEL_ID,
      name: t(locale, "native.reminder.channel"),
      importance: 4,
      visibility: 1,
      vibration: true,
    });
    const body = t(locale, "native.reminder.body");
    await LocalNotifications.schedule({
      notifications: triggers.map((tr) => ({
        id: tr.id,
        title: tr.title,
        body,
        schedule: { at: tr.at, allowWhileIdle: true },
        channelId: CHANNEL_ID,
        // Asking for exactness without the permission would open system settings.
        isExactNotification: exact,
      })),
    });
  }
  scheduledKey = key;
}
