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
 */

export const CALENDAR_IMPORT_PATH = "/api/calendar-import/";

function isIosLike(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const iOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return iOS;
}

function isStandalonePwa(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  return (
    nav.standalone === true ||
    window.matchMedia("(display-mode: standalone)").matches
  );
}

/** Open via form POST so WebKit treats the response as a calendar document. */
function handOffViaFormPost(ics: string): void {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = CALENDAR_IMPORT_PATH;
  // Standalone PWA: stay in-place so WebKit can show the calendar sheet.
  // Safari tab: new tab keeps the app visible while Calendar opens.
  form.target = isStandalonePwa() ? "_self" : "_blank";
  form.acceptCharset = "UTF-8";
  form.style.display = "none";

  const field = document.createElement("input");
  field.type = "hidden";
  field.name = "ics";
  field.value = ics;
  form.appendChild(field);

  document.body.appendChild(form);
  form.submit();
  form.remove();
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

/**
 * Deliver `ics` to the system calendar import UI.
 * Prefers the stateless POST route; falls back to a blob URL if form POST
 * cannot run (e.g. non-DOM test environment).
 */
export function handOffIcsToSystemCalendar(
  ics: string,
  filename = "event.ics",
): void {
  if (typeof document === "undefined") return;
  try {
    handOffViaFormPost(ics);
  } catch {
    handOffViaBlob(ics, filename);
  }
}
