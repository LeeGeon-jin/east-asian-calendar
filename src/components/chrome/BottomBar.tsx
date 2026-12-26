"use client";

import { useApp } from "@/app/providers";
import { IconArchive, IconSettings } from "./icons";

interface BottomBarProps {
  onToday: () => void;
}

export function BottomBar({ onToday }: BottomBarProps) {
  const { t, openSheet } = useApp();

  return (
    <footer className="no-print z-30 flex items-center justify-between gap-3 px-4 pb-[calc(0.75rem+var(--safe-bottom))] pt-2">
      <button
        type="button"
        onClick={onToday}
        className="glass-pill px-4 py-2.5 text-[15px] font-semibold"
      >
        {t("today")}
      </button>
      <div className="glass-pill flex items-center gap-0.5 p-1.5">
        <button
          type="button"
          onClick={() => openSheet("archive")}
          className="flex h-10 w-10 items-center justify-center rounded-full text-[color:var(--foreground)]"
          aria-label={t("archive")}
          title={t("archive")}
        >
          <IconArchive size={22} />
        </button>
        <button
          type="button"
          onClick={() => openSheet("settings")}
          className="flex h-10 w-10 items-center justify-center rounded-full text-[color:var(--foreground)]"
          aria-label={t("settings")}
          title={t("settings")}
        >
          <IconSettings size={22} />
        </button>
      </div>
    </footer>
  );
}
