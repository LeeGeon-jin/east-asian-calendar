import { describe, expect, it } from "vitest";
import { formatWidgetTraditionalDate } from "@/lib/native/widget-label";

describe("formatWidgetTraditionalDate", () => {
  it("uses 初一-style labels for zh locales", () => {
    const zh = formatWidgetTraditionalDate("zh-CN", "cn", "2026-02-17");
    expect(zh.dayLine).toMatch(/初|十|廿|三十/);
    expect(zh.combined).toContain(zh.monthLine);
    expect(zh.combined).toContain(zh.dayLine);
  });

  it("uses Arabic day numerals for non-zh locales like the month grid", () => {
    const en = formatWidgetTraditionalDate("en", "cn", "2026-02-17");
    expect(en.dayLine).toMatch(/^\d+$/);
    const ja = formatWidgetTraditionalDate("ja", "jp", "2026-02-17");
    expect(ja.dayLine).toMatch(/^\d+$/);
    const ko = formatWidgetTraditionalDate("ko", "kr", "2026-02-17");
    expect(ko.dayLine).toMatch(/^\d+$/);
    const vi = formatWidgetTraditionalDate("vi", "vi", "2026-02-17");
    expect(vi.dayLine).toMatch(/^\d+$/);
  });
});
