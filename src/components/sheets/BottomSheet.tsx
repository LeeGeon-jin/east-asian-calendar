"use client";

import type { ReactNode } from "react";

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  /** Sticky content below the close row (e.g. title + tabs). */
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
  if (!open) return null;
  return (
    <div className="no-print absolute inset-0 z-50 flex flex-col justify-end">
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        aria-label="Close overlay"
        onClick={onClose}
      />
      <div
        className={`relative max-h-[92%] overflow-hidden rounded-t-[28px] shadow-2xl ${
          translucent
            ? "bg-[color:var(--sheet-bg-translucent)] backdrop-blur-2xl backdrop-saturate-150"
            : "bg-[color:var(--sheet-bg)]"
        }`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-4 pb-2 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[color:var(--event-pill-bg)] text-[20px]"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        {header ? <div className="px-4 pb-3">{header}</div> : null}
        <div className="scroll-touch max-h-[calc(92dvh-3rem)] overflow-y-auto px-4 pb-[calc(1.5rem+var(--safe-bottom))]">
          {children}
        </div>
      </div>
    </div>
  );
}
