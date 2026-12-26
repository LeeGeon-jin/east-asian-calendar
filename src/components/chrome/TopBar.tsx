"use client";

import { cn } from "@/lib/cn";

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
  return (
    <header
      className="no-print z-30 flex items-center justify-between gap-2 px-3 pb-2 pt-[calc(0.5rem+var(--safe-top))]"
    >
      <div className="min-w-0 flex-1">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="glass-pill max-w-full truncate px-3 py-1.5 text-[15px] font-medium text-[color:var(--accent)]"
          >
            ‹ {backLabel}
          </button>
        ) : title ? (
          <h1 className="truncate text-[28px] font-bold leading-tight tracking-tight">
            {title}
          </h1>
        ) : null}
      </div>
      <div className="glass-pill flex items-center gap-1 p-1">
        {showViewToggle && (
          <button
            type="button"
            onClick={onToggleWeekMode}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full text-[15px]",
              weekMode === "list" && "bg-[color:var(--event-pill-bg)]",
            )}
            aria-label="Toggle timeline/list"
          >
            {weekMode === "list" ? "☰" : "▦"}
          </button>
        )}
        <button
          type="button"
          onClick={onSearch}
          className="flex h-8 w-8 items-center justify-center rounded-full text-[15px]"
          aria-label="Search"
        >
          🔍
        </button>
        <button
          type="button"
          onClick={onAdd}
          className="flex h-8 w-8 items-center justify-center rounded-full text-[18px] font-medium"
          aria-label="Add"
        >
          +
        </button>
      </div>
    </header>
  );
}
