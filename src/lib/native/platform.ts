import { Capacitor } from "@capacitor/core";

/** True when running inside the Capacitor Android shell. */
export function isAndroidNative(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
}

/** True for any Capacitor native shell (Android today; iOS later if added). */
export function isNativeApp(): boolean {
  return Capacitor.isNativePlatform();
}
