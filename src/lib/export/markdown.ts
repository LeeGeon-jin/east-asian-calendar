import type { DayItem } from "@/data/festivals";
import { t, type Locale } from "@/i18n";
import { formatFestivalTitle } from "@/lib/calendar-engine";

export function exportColoredMarkdown(
  rangeLabel: string,
  days: Array<{ date: string; title: string; items: DayItem[] }>,
  options?: Locale | { locale?: Locale; hanziSideBySide?: boolean },
): string {
  const opts =
    typeof options === "string" || options === undefined
      ? { locale: options, hanziSideBySide: true }
      : options;
  const locale = opts.locale;
  const sideBySide = opts.hanziSideBySide ?? true;
  const localized =
    locale === "ja" || locale === "ko" || locale === "vi" ? locale : undefined;
  const heading = localized
    ? t(localized, "archive.title")
    : "East Asian Calendar Archive";
  const lines: string[] = [
    `# ${heading}`,
    ``,
    `> ${rangeLabel}`,
    ``,
  ];
  const kindKeys = {
    festival: "category.festival",
    solarTerm: "category.solarTerm",
    seasonalMarker: "category.sanfuShujiu",
    user: "category.user",
  } as const;
  for (const day of days) {
    lines.push(
      `## <span style="color:#FF3B30">${day.title}</span> <small style="color:#888">${day.date}</small>`,
      ``,
    );
    if (day.items.length === 0) {
      lines.push(`_${localized ? t(localized, "noEvents") : "No events"}_`, ``);
      continue;
    }
    for (const item of day.items) {
      const kind = localized ? t(localized, kindKeys[item.kind]) : item.kind;
      const badge = `<span style="display:inline-block;padding:2px 8px;border-radius:999px;background:${item.color}33;color:${item.color};font-size:12px">${kind}</span>`;
      const title =
        locale != null
          ? formatFestivalTitle(item.title, item.hanzi, sideBySide, locale)
          : item.title;
      lines.push(
        `- ${badge} **${title}**${item.allDay ? "" : ` \`${item.startTime ?? ""}\``}`,
      );
    }
    lines.push(``);
  }
  return lines.join("\n");
}
