import { Capacitor } from "@capacitor/core";

/** True when running inside the Capacitor Android shell. */
export function isAndroidNative(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
}
