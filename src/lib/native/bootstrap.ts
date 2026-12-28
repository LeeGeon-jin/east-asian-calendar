import { App } from "@capacitor/app";
import type { CalendarSystem } from "@/lib/calendar-engine";
import type { Locale } from "@/i18n";
import type { UserEvent } from "@/lib/db/schema";
import { installAndroidBackButton, type AndroidBackHandlers } from "./back-button";
import { refreshAndroidReminders } from "./notifications";
import { serializeLatest } from "./serial";
import { installSystemBarsListener, syncSystemBars } from "./system-bars";
import { refreshAndroidWidget } from "./widget";

export interface AndroidSyncState {
  events: UserEvent[];
  system: CalendarSystem;
  locale: Locale;
}

/** Bring the widget and the scheduled reminders in line with the app's data. */
export const syncAndroidData = serializeLatest(
  async ({ events, system, locale }: AndroidSyncState) => {
    const results = await Promise.allSettled([
      refreshAndroidWidget(locale, system),
      refreshAndroidReminders(events, system, locale),
    ]);
    for (const r of results) {
      if (r.status === "rejected") console.error("Android sync failed", r.reason);
    }
  },
);

/** Listeners that live as long as the app: back button, resume, system theme. */
export function installAndroidShell(options: {
  getBackHandlers: () => AndroidBackHandlers;
  onResume: () => void;
}): () => void {
  const removeBack = installAndroidBackButton(options.getBackHandlers);
  const removeBars = installSystemBarsListener();
  const resume = App.addListener("resume", options.onResume);
  return () => {
    removeBack();
    removeBars();
    void resume.then((handle) => handle.remove());
  };
}

export { syncSystemBars };
