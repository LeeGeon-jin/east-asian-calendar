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
  await EastAsianCalendar.setWindowBackground({
    color: getComputedStyle(root).getPropertyValue("--surface").trim(),
  });
}

/** Follow the phone switching between light and dark while the app is open. */
export function installSystemBarsListener(): () => void {
  const query = window.matchMedia("(prefers-color-scheme: dark)");
  const onChange = () => void syncSystemBars();
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
