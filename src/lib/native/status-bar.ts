import { StatusBar, Style } from "@capacitor/status-bar";
import { isAndroidNative } from "./platform";

/** Edge-to-edge status bar; content uses CSS safe-area insets. */
export async function configureAndroidStatusBar(
  theme: "system" | "light" | "dark",
): Promise<void> {
  if (!isAndroidNative()) return;
  try {
    await StatusBar.setOverlaysWebView({ overlay: true });
    let dark = theme === "dark";
    if (theme === "system" && typeof window !== "undefined") {
      dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    await StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light });
    await StatusBar.setBackgroundColor({ color: "#00000000" });
  } catch {
    // Older WebViews may reject overlay; safe areas still apply via CSS.
  }
}
