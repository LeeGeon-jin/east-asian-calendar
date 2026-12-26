"use client";

import type { ReactNode } from "react";
import { useApp } from "@/app/providers";

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  /** Fixed content below the close row (e.g. title + tabs). */
  header?: ReactNode;
  /** Soft glass panel so live backdrop changes show through. */
  translucent?: boolean;
}

export function BottomSheet({
  open,
  onClose,
  children,
  header,
  translucent = false,
}: BottomSheetProps) {
  const { t } = useApp();
  if (!open) return null;
  return (
    <div className="no-print absolute inset-0 z-50 flex flex-col justify-end">
      <button
        type="button"
        className={`absolute inset-0 transition-colors duration-200 ${
          translucent ? "bg-black/20" : "bg-black/50"
        }`}
        aria-label={t("close")}
        onClick={onClose}
      />
      <div
        className={`relative max-h-[92%] overflow-hidden rounded-t-[28px] shadow-2xl ${
          header ? "flex flex-col" : ""
        } ${
          translucent
            ? "settings-sheet-glass backdrop-blur-xl backdrop-saturate-150"
            : "bg-[color:var(--sheet-bg)]"
        }`}
      >
        <div className="sticky top-0 z-10 flex shrink-0 items-center justify-between px-4 pb-2 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[color:var(--event-pill-bg)] text-[20px]"
            aria-label={t("close")}
          >
            ×
          </button>
        </div>
        {header ? <div className="shrink-0 px-4 pb-3">{header}</div> : null}
        <div
          className={`scroll-touch max-h-[calc(92dvh-3rem)] overflow-y-auto px-4 pb-[calc(1.5rem+var(--safe-bottom))] ${
            header ? "min-h-0" : ""
          }`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
