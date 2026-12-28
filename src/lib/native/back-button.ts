import { App } from "@capacitor/app";
import type { SheetKind } from "@/app/providers";

export interface AndroidBackHandlers {
  sheet: SheetKind;
  closeSheet: () => void;
  /** True when Settings is showing a subpage such as About. */
  subpageOpen?: boolean;
  closeSubpage?: () => void;
  view?: "month" | "year" | "week";
  setView?: (v: "month" | "year" | "week") => void;
}

/**
 * Android hardware / gesture back:
 * Settings subpage → Settings tabs → close sheet → week→month → month→year → leave app.
 */
export function installAndroidBackButton(
  getHandlers: () => AndroidBackHandlers,
): () => void {
  const sub = App.addListener("backButton", ({ canGoBack }) => {
    const h = getHandlers();
    if (h.subpageOpen && h.closeSubpage) {
      h.closeSubpage();
      return;
    }
    if (h.sheet) {
      h.closeSheet();
      return;
    }
    if (h.view === "week" && h.setView) {
      h.setView("month");
      return;
    }
    if (h.view === "month" && h.setView) {
      h.setView("year");
      return;
    }
    if (canGoBack) {
      window.history.back();
      return;
    }
    void App.exitApp();
  });

  return () => {
    void sub.then((handle) => handle.remove());
  };
}
