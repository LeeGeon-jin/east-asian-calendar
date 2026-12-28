/**
 * Hand a generated .ics off to the OS calendar import UI.
 *
 * iOS Safari / home-screen PWA: POST the payload to a same-origin route that
 * responds with `Content-Type: text/calendar` + `Content-Disposition: inline`.
 * Safari then opens the Calendar preview sheet (Add / Add All). A confirmation
 * tap in Calendar is still required by the OS.
 *
 * Android Chrome: the same POST typically downloads or opens the .ics; Chrome
 * then offers the installed calendar app. Blob fallback uses a download link.
 *
 * Nothing is stored server-side — the route only echoes the request body.
 *
 * Popup note: Safari blocks `target=_blank` after an `await`. Callers must
 * build the ICS and call `reserveCalendarImportWindow()` in the same turn as
 * the tap, then pass that window into `handOffIcsToSystemCalendar`.
 */

export const CALENDAR_IMPORT_PATH = "/api/calendar-import/";
export const CALENDAR_IMPORT_WINDOW_NAME = "eac-calendar-import";

function isIosLike(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

function isStandalonePwa(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  return (
    nav.standalone === true ||
    window.matchMedia("(display-mode: standalone)").matches
  );
}

/**
 * Open a blank named window during the user-gesture turn so a later form POST
 * (after `await upsertEvent`) is not treated as a blocked popup on Safari.
 * Returns null in standalone PWA (uses `_self`) or when the popup is blocked.
 */
export function reserveCalendarImportWindow(): Window | null {
  if (typeof window === "undefined") return null;
  if (isStandalonePwa()) return null;
  try {
    return window.open("about:blank", CALENDAR_IMPORT_WINDOW_NAME);
  } catch {
    return null;
  }
}

/** Open via form POST so WebKit treats the response as a calendar document. */
function handOffViaFormPost(ics: string, reserved: Window | null): boolean {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = CALENDAR_IMPORT_PATH;
  form.acceptCharset = "UTF-8";
  form.style.display = "none";

  if (isStandalonePwa()) {
    // Same-document navigation keeps the installed PWA able to show Calendar.
    form.target = "_self";
  } else if (reserved && !reserved.closed) {
    form.target = CALENDAR_IMPORT_WINDOW_NAME;
  } else {
    return false;
  }

  const field = document.createElement("input");
  field.type = "hidden";
  field.name = "ics";
  field.value = ics;
  form.appendChild(field);

  document.body.appendChild(form);
  form.submit();
  form.remove();
  return true;
}

/** Fallback: object-URL without `download` so mobile browsers can open Calendar. */
function handOffViaBlob(ics: string, filename: string): void {
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.rel = "noopener";
  // Prefer opening over silent save on mobile; keep download for desktop.
  if (!isIosLike() && !/Android/i.test(navigator.userAgent || "")) {
    a.download = filename;
  }
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export interface SystemCalendarHandoffOptions {
  /** Window opened during the user gesture via `reserveCalendarImportWindow`. */
  reservedWindow?: Window | null;
  filename?: string;
}

/**
 * Deliver `ics` to the system calendar import UI.
 * Prefers the reserved-window / `_self` form POST; falls back to a blob URL
 * when the popup was blocked or form POST cannot run.
 */
export function handOffIcsToSystemCalendar(
  ics: string,
  options: SystemCalendarHandoffOptions = {},
): void {
  if (typeof document === "undefined") return;
  const filename = options.filename ?? "event.ics";
  try {
    const ok = handOffViaFormPost(ics, options.reservedWindow ?? null);
    if (!ok) handOffViaBlob(ics, filename);
  } catch {
    handOffViaBlob(ics, filename);
  }
}
