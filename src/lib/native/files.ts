import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import { isAndroidNative } from "./platform";
import { EastAsianCalendar } from "./plugin";

/** The share plugin reports a dismissed or already open sheet as an error. */
export function isShareDismissal(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /cancel|while sharing is in progress/i.test(message);
}

/** Download on the web; write to the cache and open the share sheet on Android. */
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

  const { uri } = await Filesystem.writeFile({
    path: options.filename,
    data: options.text,
    directory: Directory.Cache,
    encoding: Encoding.UTF8,
  });
  try {
    await Share.share({
      title: options.filename,
      files: [uri],
      dialogTitle: options.dialogTitle ?? options.filename,
    });
  } catch (error) {
    if (!isShareDismissal(error)) throw error;
  }
}

/** Print HTML through Android's print dialog, which can also save a PDF. */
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
