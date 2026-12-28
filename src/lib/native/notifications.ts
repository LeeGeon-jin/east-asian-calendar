import { LocalNotifications } from "@capacitor/local-notifications";
import type { CalendarSystem } from "@/lib/calendar-engine";
import type { Locale } from "@/i18n";
import { t } from "@/i18n";
import type { UserEvent } from "@/lib/db/schema";
import { isAndroidNative } from "./platform";
import { buildReminderTriggers } from "./reminder-triggers";

const CHANNEL_ID = "event_reminders";

async function ensureChannel(): Promise<void> {
  await LocalNotifications.createChannel({
    id: CHANNEL_ID,
    name: t("en", "event.reminder"),
    description: t("en", "event.reminder"),
    importance: 5,
    visibility: 1,
    sound: "default",
    vibration: true,
  });
}

/**
 * Request notification permission when the OS requires it (Android 13+).
 * Safe to call repeatedly; no-op off Android.
 */
export async function ensureNotificationPermission(): Promise<boolean> {
  if (!isAndroidNative()) return false;
  const current = await LocalNotifications.checkPermissions();
  if (current.display === "granted") return true;
  const next = await LocalNotifications.requestPermissions();
  return next.display === "granted";
}

/**
 * Cancel pending alarms and schedule a rolling window of upcoming reminders.
 * Survives reboot via the Capacitor Local Notifications boot receiver.
 */
export async function refreshAndroidReminders(
  events: UserEvent[],
  system: CalendarSystem,
  locale: Locale,
): Promise<void> {
  if (!isAndroidNative()) return;

  const permitted = await ensureNotificationPermission();
  if (!permitted) return;

  await ensureChannel();

  const pending = await LocalNotifications.getPending();
  if (pending.notifications.length > 0) {
    await LocalNotifications.cancel({
      notifications: pending.notifications.map((n) => ({ id: n.id })),
    });
  }

  const triggers = buildReminderTriggers(events, system, {
    bodyForEvent: () => t(locale, "native.reminder.body"),
  });
  if (triggers.length === 0) return;

  // Channel name follows the active app language when possible.
  await LocalNotifications.createChannel({
    id: CHANNEL_ID,
    name: t(locale, "event.reminder"),
    description: t(locale, "native.reminder.channel"),
    importance: 5,
    visibility: 1,
    sound: "default",
    vibration: true,
  });

  await LocalNotifications.schedule({
    notifications: triggers.map((tr) => ({
      id: tr.id,
      title: tr.title,
      body: tr.body || t(locale, "native.reminder.body"),
      schedule: { at: tr.at, allowWhileIdle: true },
      channelId: CHANNEL_ID,
      extra: {
        eventId: tr.eventId,
        gregorianDate: tr.gregorianDate,
      },
    })),
  });
}
