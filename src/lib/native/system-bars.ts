import { SystemBars, SystemBarsStyle } from "@capacitor/core";
import { EastAsianCalendar } from "./plugin";

/** Match the status and navigation bar icons, and the colour behind them, to the page. */
export async function syncSystemBars(): Promise<void> {
  const root = document.documentElement;
  const theme = root.getAttribute("data-theme");
  const dark = theme
    ? theme === "dark"
    : window.matchMedia("(prefers-color-scheme: dark)").matches;
  await SystemBars.setStyle({
    style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light,
  });
  const color = rgbToHex(getComputedStyle(document.body).backgroundColor);
  if (color) await EastAsianCalendar.setWindowBackground({ color });
}

/** Android only parses #rrggbb, while the built stylesheet may shorten colours to #rgb. */
export function rgbToHex(rgb: string): string | null {
  const channels = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(rgb)?.slice(1);
  if (!channels) return null;
  return `#${channels.map((c) => Number(c).toString(16).padStart(2, "0")).join("")}`;
}

/** Follow the phone switching between light and dark while the app is open. */
export function installSystemBarsListener(): () => void {
  const query = window.matchMedia("(prefers-color-scheme: dark)");
  const onChange = () => void syncSystemBars();
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
