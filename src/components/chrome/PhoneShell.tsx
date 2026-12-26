"use client";

import type { ReactNode } from "react";

export function PhoneShell({ children }: { children: ReactNode }) {
  return (
    <div className="phone-frame-host">
      <div className="phone-frame">{children}</div>
    </div>
  );
}
