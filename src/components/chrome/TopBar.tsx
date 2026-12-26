"use client";

import { useApp } from "@/app/providers";
import { cn } from "@/lib/cn";
import {
  IconChevronBack,
  IconGrid,
  IconList,
  IconPlus,
  IconSearch,
} from "./icons";

interface TopBarProps {
  backLabel?: string;
  onBack?: () => void;
  title?: string;
  showViewToggle?: boolean;
  weekMode?: "timeline" | "list";
  onToggleWeekMode?: () => void;
  onSearch: () => void;
  onAdd: () => void;
}

export function TopBar({
  backLabel,
  onBack,
  title,
  showViewToggle,
  weekMode,
  onToggleWeekMode,
  onSearch,
  onAdd,
}: TopBarProps) {
  const { t, locale, settings } = useApp();
  const backParts = backLabel ? backLabel.split(" · ") : [];
  const backNom =
    locale === "vi" && settings.hanziSideBySide ? " font-nom" : "";
  // Vietnamese-only: enlarge the back pill so Quốc Ngữ + Hán-Nôm stay readable
  // on 375–390px phones. Other locales keep the original 15px size.
  const backSize =
    locale === "vi"
      ? "min-h-14 px-4 py-2 text-[16px]"
      : "min-h-14 px-4 py-2 text-[15px]";
  return (
    <header className="no-print z-30 flex items-center justify-between gap-2 px-3 pb-2 pt-[calc(0.5rem+var(--safe-top))]">
      <div className="min-w-0 flex-1">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className={`glass-pill inline-flex max-w-full items-center gap-1.5 font-medium leading-snug text-[color:var(--accent)] ${backSize}${backNom}`}
          >
            {/*
              Crisp SVG chevron (shared across locales). Label text size stays
              locale-specific. Never truncate — grow/wrap at · boundaries so
              labels like `tháng Một · 𣎃𠬠` stay intact.
            */}
            <IconChevronBack className="shrink-0" />
            <span className="inline-flex min-w-0 flex-wrap items-baseline gap-x-1.5">
              {backParts[0] ? (
                <span className="whitespace-nowrap">{backParts[0]}</span>
              ) : null}
              {backParts.slice(1).map((part, i) => (
                <span key={`${i}-${part}`} className="whitespace-nowrap">
                  · {part}
                </span>
              ))}
            </span>
          </button>
        ) : title ? (
          <h1 className="truncate text-[28px] font-bold leading-tight tracking-tight">
            {title}
          </h1>
        ) : null}
      </div>
      <div className="glass-pill flex shrink-0 items-center gap-1 p-1.5">
        {showViewToggle && (
          <button
            type="button"
            onClick={onToggleWeekMode}
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-full text-[color:var(--foreground)]",
              weekMode === "list" && "bg-[color:var(--event-pill-bg)]",
            )}
            aria-label={`${t("timeline")} / ${t("list")}`}
          >
            {weekMode === "list" ? (
              <IconList size={22} />
            ) : (
              <IconGrid size={22} />
            )}
          </button>
        )}
        <button
          type="button"
          onClick={onSearch}
          className="flex h-11 w-11 items-center justify-center rounded-full text-[color:var(--foreground)]"
          aria-label={t("search")}
        >
          <IconSearch size={22} />
        </button>
        <button
          type="button"
          onClick={onAdd}
          className="flex h-11 w-11 items-center justify-center rounded-full text-[color:var(--foreground)]"
          aria-label={t("add")}
        >
          <IconPlus size={22} />
        </button>
      </div>
    </header>
  );
}
