"use client";

import type { ReactNode } from "react";

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
}

export function BottomSheet({ open, onClose, children }: BottomSheetProps) {
  if (!open) return null;
  return (
    <div className="no-print absolute inset-0 z-50 flex flex-col justify-end">
      <button
        type="button"
        className="absolute inset-0 bg-black/50"
        aria-label="Close overlay"
        onClick={onClose}
      />
      <div className="relative max-h-[92%] overflow-hidden rounded-t-[28px] bg-[color:var(--sheet-bg)] shadow-2xl">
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
        <div className="scroll-touch max-h-[calc(92dvh-3rem)] overflow-y-auto px-4 pb-[calc(1.5rem+var(--safe-bottom))]">
          {children}
        </div>
      </div>
    </div>
  );
}
