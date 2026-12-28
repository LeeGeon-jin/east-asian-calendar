/**
 * Hand a generated .ics off to the OS calendar import UI.
 *
 * iOS Safari / home-screen PWA: same-tab GET navigation to a stateless
 * `/api/calendar-import/?p=…` link that regenerates the ICS server-side.
 * Safari opens the Calendar preview sheet (Add / Add All). One OS confirmation
 * tap is still required. Not a subscription — never uses webcal://.
 *
 * Android / desktop: download or open the locally generated .ics blob without
 * leaving a blank tab and without depending on the server route.
 */

import {
  buildSystemImportUrl,
  type BuildSystemImportUrlInput,
} from "@/lib/ics/system-import-link";
import { openIcsWithSystemCalendar } from "@/lib/native/files";
import { isAndroidNative } from "@/lib/native/platform";

export { CALENDAR_IMPORT_PATH } from "@/lib/ics/system-import-link";

function isIosLike(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

/** Object-URL download / open for Android Chrome and desktop browsers. */
function handOffViaBlob(ics: string, filename: string): void {
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.rel = "noopener";
  // Desktop: force download. Android: omit download so Chrome can open/share.
  if (!/Android/i.test(navigator.userAgent || "")) {
    a.download = filename;
  }
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export interface SystemCalendarHandoffOptions {
  /** Locally generated ICS (used on Android / desktop). */
  ics: string;
  /** Compact event fields for the iOS GET link (not the expanded ICS). */
  link: BuildSystemImportUrlInput;
  filename?: string;
}

/**
 * Deliver the current event to the system calendar.
 * Call only after the event has been saved to IndexedDB.
 * Capacitor Android uses a native VIEW intent; web Android/desktop keep the blob path.
 */
export function handOffIcsToSystemCalendar(
  options: SystemCalendarHandoffOptions,
): void {
  if (typeof document === "undefined") return;
  const filename = options.filename ?? "event.ics";

  if (isAndroidNative()) {
    void openIcsWithSystemCalendar(options.ics, filename);
    return;
  }

  if (isIosLike()) {
    const href = buildSystemImportUrl(options.link);
    window.location.assign(href);
    return;
  }

  handOffViaBlob(options.ics, filename);
}
