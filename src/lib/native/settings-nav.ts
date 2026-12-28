/** Lightweight bridge so the Android back button can leave the About panel. */

let aboutOpen = false;
let closeAbout: (() => void) | null = null;

export function registerSettingsAboutNav(options: {
  aboutOpen: boolean;
  closeAbout: () => void;
}): void {
  aboutOpen = options.aboutOpen;
  closeAbout = options.closeAbout;
}

export function clearSettingsAboutNav(): void {
  aboutOpen = false;
  closeAbout = null;
}

export function getSettingsAboutNav(): {
  aboutOpen: boolean;
  closeAbout?: () => void;
} {
  return {
    aboutOpen,
    closeAbout: closeAbout ?? undefined,
  };
}
