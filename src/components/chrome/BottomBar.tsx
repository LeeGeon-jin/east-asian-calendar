"use client";

import { useApp } from "@/app/providers";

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
        className="glass-pill px-4 py-2 text-[15px] font-semibold"
      >
        {t("today")}
      </button>
      <div className="glass-pill flex items-center p-1">
        <button
          type="button"
          onClick={() => openSheet("archive")}
          className="flex h-9 w-9 items-center justify-center rounded-full text-[16px]"
          aria-label={t("archive")}
          title={t("archive")}
        >
          ▤
        </button>
        <button
          type="button"
          onClick={() => openSheet("settings")}
          className="flex h-9 w-9 items-center justify-center rounded-full text-[16px]"
          aria-label={t("settings")}
          title={t("settings")}
        >
          ⚙
        </button>
      </div>
    </footer>
  );
}
