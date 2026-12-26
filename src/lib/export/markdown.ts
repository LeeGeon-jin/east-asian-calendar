import type { DayItem } from "@/data/festivals";
import type { AppLocale } from "@/lib/calendar-engine";
import { formatFestivalTitle } from "@/lib/calendar-engine";

export function exportColoredMarkdown(
  rangeLabel: string,
  days: Array<{ date: string; title: string; items: DayItem[] }>,
  options?: { locale?: AppLocale; hanziSideBySide?: boolean },
): string {
  const locale = options?.locale ?? "en";
  const sideBySide = options?.hanziSideBySide ?? true;
  const lines: string[] = [
    `# East Asian Calendar Archive`,
    ``,
    `> ${rangeLabel}`,
    ``,
  ];
  for (const day of days) {
    lines.push(
      `## <span style="color:#FF3B30">${day.title}</span> <small style="color:#888">${day.date}</small>`,
      ``,
    );
    if (day.items.length === 0) {
      lines.push(`_No events_`, ``);
      continue;
    }
    for (const item of day.items) {
      const badge = `<span style="display:inline-block;padding:2px 8px;border-radius:999px;background:${item.color}33;color:${item.color};font-size:12px">${item.kind}</span>`;
      const title = formatFestivalTitle(
        item.title,
        item.hanzi,
        sideBySide,
        locale,
      );
      lines.push(`- ${badge} **${title}**${item.allDay ? "" : ` \`${item.startTime ?? ""}\``}`);
    }
    lines.push(``);
  }
  return lines.join("\n");
}
