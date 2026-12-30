import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, finalizeSettings } from "@/lib/db/schema";
import {
  defaultPackOkinawaAmami,
  withLinkedOkinawaAmami,
} from "@/lib/okinawa-amami-setting";

describe("Okinawa·Amami pack default", () => {
  it("is on for Japanese UI only", () => {
    expect(defaultPackOkinawaAmami("ja")).toBe(true);
    for (const locale of ["zh-CN", "zh-TW", "en", "ko", "vi"] as const) {
      expect(defaultPackOkinawaAmami(locale)).toBe(false);
    }
    expect(
      finalizeSettings({ ...DEFAULT_SETTINGS, locale: "ja" }).packOkinawaAmami,
    ).toBe(true);
  });

  it("follows language switches until the user toggles it", () => {
    expect(
      withLinkedOkinawaAmami(DEFAULT_SETTINGS, { locale: "ja" })
        .packOkinawaAmami,
    ).toBe(true);

    const off = withLinkedOkinawaAmami(
      { ...DEFAULT_SETTINGS, locale: "ja", packOkinawaAmami: true },
      { packOkinawaAmami: false },
    );
    expect(off.packOkinawaAmamiManual).toBe(true);

    const manual = {
      ...DEFAULT_SETTINGS,
      locale: "ja" as const,
      packOkinawaAmami: false,
      packOkinawaAmamiManual: true,
    };
    expect(finalizeSettings(manual).packOkinawaAmami).toBe(false);
    expect(
      withLinkedOkinawaAmami(manual, { locale: "en" }).packOkinawaAmami,
    ).toBeUndefined();
  });
});
