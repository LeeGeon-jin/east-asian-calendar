import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import { registerPlugin } from "@capacitor/core";
import { isAndroidNative } from "./platform";

interface EastAsianCalendarPlugin {
  openIcs(options: { path: string; mimeType?: string }): Promise<void>;
  printHtml(options: { html: string; jobName: string }): Promise<void>;
}

const EastAsianCalendar = registerPlugin<EastAsianCalendarPlugin>(
  "EastAsianCalendar",
);

/** Write UTF-8 text into cache and open the system share sheet. */
export async function saveAndShareText(options: {
  filename: string;
  text: string;
  mimeType: string;
  dialogTitle?: string;
}): Promise<void> {
  if (!isAndroidNative()) {
    const blob = new Blob([options.text], { type: options.mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = options.filename;
    a.click();
    URL.revokeObjectURL(url);
    return;
  }

  const path = options.filename.replace(/^\/+/, "");
  const written = await Filesystem.writeFile({
    path,
    data: options.text,
    directory: Directory.Cache,
    encoding: Encoding.UTF8,
  });

  await Share.share({
    title: options.filename,
    url: written.uri,
    dialogTitle: options.dialogTitle ?? options.filename,
  });
}

/** Hand an ICS file to a calendar app via a content:// VIEW intent. */
export async function openIcsWithSystemCalendar(
  ics: string,
  filename = "event.ics",
): Promise<void> {
  if (!isAndroidNative()) {
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.click();
    URL.revokeObjectURL(url);
    return;
  }

  const path = filename.replace(/^\/+/, "");
  const written = await Filesystem.writeFile({
    path,
    data: ics,
    directory: Directory.Cache,
    encoding: Encoding.UTF8,
  });
  await EastAsianCalendar.openIcs({
    path: written.uri,
    mimeType: "text/calendar",
  });
}

/** Print HTML through Android PrintManager (PDF destination available). */
export async function printHtmlDocument(
  html: string,
  jobName: string,
): Promise<void> {
  if (!isAndroidNative()) {
    window.print();
    return;
  }
  await EastAsianCalendar.printHtml({ html, jobName });
}

export { EastAsianCalendar };
