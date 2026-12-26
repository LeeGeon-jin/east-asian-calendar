"use client";

import type { ReactNode } from "react";
import { CalendarBackdrop } from "@/components/chrome/CalendarBackdrop";

export function PhoneShell({ children }: { children: ReactNode }) {
  return (
    <div className="phone-frame-host">
      <div className="phone-frame">
        <CalendarBackdrop />
        <div className="relative z-[1] flex min-h-0 flex-1 flex-col overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  );
}
