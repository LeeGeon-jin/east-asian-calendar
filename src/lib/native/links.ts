import { Browser } from "@capacitor/browser";
import { isAndroidNative } from "./platform";

/**
 * Open http(s)/mailto links in the system browser or mail app on Android.
 * Leaves normal `<a target=_blank>` behavior alone on the web.
 */
export async function openExternalUrl(url: string): Promise<void> {
  if (!url) return;
  if (!isAndroidNative()) {
    window.open(url, "_blank", "noopener,noreferrer");
    return;
  }

  if (url.startsWith("mailto:")) {
    // Capacitor Browser does not handle mailto; hand off to the OS.
    window.location.href = url;
    return;
  }

  try {
    await Browser.open({ url });
  } catch {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

/** Capture About / Settings external anchors on Android only. */
export function installAndroidExternalLinkHandler(): () => void {
  if (!isAndroidNative() || typeof document === "undefined") {
    return () => {};
  }

  const onClick = (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const anchor = target.closest("a[href]") as HTMLAnchorElement | null;
    if (!anchor) return;
    const href = anchor.getAttribute("href");
    if (!href) return;
    if (
      href.startsWith("http://") ||
      href.startsWith("https://") ||
      href.startsWith("mailto:")
    ) {
      event.preventDefault();
      void openExternalUrl(href);
    }
  };

  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}
