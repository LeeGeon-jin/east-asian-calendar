"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/app/providers";
import { getBackgroundPreset } from "@/data/backgrounds";
import { getUploadedBackground } from "@/lib/db/schema";

export function CalendarBackdrop() {
  const { settings } = useApp();
  const mode = settings.backgroundMode ?? "none";
  const overlay = settings.backgroundOverlay ?? 0.68;
  const blur = settings.backgroundBlur ?? 4;
  const [uploadUrl, setUploadUrl] = useState<string | null>(null);

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;

    if (mode !== "upload") {
      setUploadUrl(null);
      return;
    }

    (async () => {
      const row = await getUploadedBackground();
      if (cancelled) return;
      if (!row) {
        setUploadUrl(null);
        return;
      }
      objectUrl = URL.createObjectURL(row.data);
      if (cancelled) {
        URL.revokeObjectURL(objectUrl);
        return;
      }
      setUploadUrl(objectUrl);
    })();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [mode, settings.backgroundMode, settings.backgroundPresetId]);

  const preset = getBackgroundPreset(settings.backgroundPresetId);
  const imageUrl =
    mode === "preset"
      ? (preset?.image ?? null)
      : mode === "upload"
        ? uploadUrl
        : null;

  useEffect(() => {
    const frame = document.querySelector(".phone-frame");
    if (!frame) return;
    frame.classList.toggle("has-calendar-backdrop", Boolean(imageUrl));
    return () => {
      frame.classList.remove("has-calendar-backdrop");
    };
  }, [imageUrl]);

  if (mode === "none" || !imageUrl) return null;

  return (
    <div className="calendar-backdrop" aria-hidden="true">
      <div
        className="calendar-backdrop-image"
        style={{
          filter: blur > 0 ? `blur(${blur}px)` : undefined,
          transform: blur > 0 ? "scale(1.08)" : undefined,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center"
        />
      </div>
      <div
        className="calendar-backdrop-overlay"
        style={{ ["--bg-overlay" as string]: String(overlay) }}
      />
    </div>
  );
}
