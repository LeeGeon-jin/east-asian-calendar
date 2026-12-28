import type { CalendarSystem } from "@/lib/calendar-engine";
import type { Locale } from "@/i18n";
import type { UserEvent } from "@/lib/db/schema";
import { installAndroidBackButton, type AndroidBackHandlers } from "./back-button";
import { installAndroidExternalLinkHandler } from "./links";
import { refreshAndroidReminders } from "./notifications";
import { isAndroidNative } from "./platform";
import { configureAndroidStatusBar } from "./status-bar";
import { refreshAndroidWidget } from "./widget";

export async function syncAndroidNativeState(options: {
  events: UserEvent[];
  system: CalendarSystem;
  locale: Locale;
  theme: "system" | "light" | "dark";
}): Promise<void> {
  if (!isAndroidNative()) return;
  await configureAndroidStatusBar(options.theme);
  await refreshAndroidWidget(options.locale, options.system);
  await refreshAndroidReminders(options.events, options.system, options.locale);
}

export function installAndroidShell(options: {
  getBackHandlers: () => AndroidBackHandlers;
}): () => void {
  if (!isAndroidNative()) return () => {};
  const removeLinks = installAndroidExternalLinkHandler();
  const removeBack = installAndroidBackButton(options.getBackHandlers);
  return () => {
    removeLinks();
    removeBack();
  };
}

export { isAndroidNative } from "./platform";
