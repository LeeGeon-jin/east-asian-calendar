/** Lightweight bridge so the Android back button can leave a Settings subpage. */

let subpageOpen = false;
let closeSubpage: (() => void) | null = null;

export function registerSettingsSubpageNav(options: {
  subpageOpen: boolean;
  closeSubpage: () => void;
}): void {
  subpageOpen = options.subpageOpen;
  closeSubpage = options.closeSubpage;
}

export function clearSettingsSubpageNav(): void {
  subpageOpen = false;
  closeSubpage = null;
}

export function getSettingsSubpageNav(): {
  subpageOpen: boolean;
  closeSubpage?: () => void;
} {
  return {
    subpageOpen,
    closeSubpage: closeSubpage ?? undefined,
  };
}
