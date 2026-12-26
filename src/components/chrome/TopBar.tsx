"use client";

import { useApp } from "@/app/providers";
import { cn } from "@/lib/cn";
import { IconGrid, IconList, IconPlus, IconSearch } from "./icons";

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
  const { t } = useApp();
  return (
    <header className="no-print z-30 flex items-center justify-between gap-2 px-3 pb-2 pt-[calc(0.5rem+var(--safe-top))]">
      <div className="min-w-0 flex-1">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="glass-pill max-w-full px-3 py-1.5 text-[15px] font-medium leading-tight text-[color:var(--accent)]"
          >
            <span className="inline-block max-w-[min(52vw,14rem)] truncate align-bottom">
              ‹ {backLabel}
            </span>
          </button>
        ) : title ? (
          <h1 className="truncate text-[28px] font-bold leading-tight tracking-tight">
            {title}
          </h1>
        ) : null}
      </div>
      <div className="glass-pill flex items-center gap-1 p-1.5">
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
