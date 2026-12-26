"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  APP_NAMES,
  detectSystemLocale,
  t as translate,
  type Locale,
  type MessageKey,
} from "@/i18n";
import {
  DEFAULT_SETTINGS,
  db,
  deleteEvent as dbDeleteEvent,
  getSettings,
  listEvents,
  saveSettings,
  upsertEvent as dbUpsertEvent,
  type AppSettings,
  type UserEvent,
} from "@/lib/db/schema";
import {
  defaultSystemForLocale,
  defaultWeekStartForLocale,
} from "@/lib/calendar-engine";

export type ViewMode = "month" | "year" | "week";
export type WeekMode = "timeline" | "list";
export type SheetKind =
  | null
  | "search"
  | "settings"
  | "archive"
  | "event-form"
  | "event-detail";

interface AppContextValue {
  settings: AppSettings;
  locale: Locale;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
  appName: string;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  events: UserEvent[];
  refreshEvents: () => Promise<void>;
  upsertEvent: (e: UserEvent) => Promise<void>;
  removeEvent: (id: string) => Promise<void>;
  view: ViewMode;
  setView: (v: ViewMode) => void;
  weekMode: WeekMode;
  setWeekMode: (m: WeekMode) => void;
  selectedYmd: string;
  setSelectedYmd: (ymd: string) => void;
  focusTraditional: { year: number; month: number; isLeapMonth: boolean } | null;
  setFocusTraditional: (
    v: { year: number; month: number; isLeapMonth: boolean } | null,
  ) => void;
  sheet: SheetKind;
  openSheet: (s: Exclude<SheetKind, null>) => void;
  closeSheet: () => void;
  detailId: string | null;
  setDetailId: (id: string | null) => void;
  editingEvent: UserEvent | null;
  setEditingEvent: (e: UserEvent | null) => void;
  hydrated: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

function applyTheme(theme: AppSettings["theme"]) {
  const root = document.documentElement;
  if (theme === "system") {
    root.removeAttribute("data-theme");
  } else {
    root.setAttribute("data-theme", theme);
  }
}

function resolveLocale(settings: AppSettings): Locale {
  if (settings.localeMode === "manual") return settings.locale;
  return detectSystemLocale(navigator.language);
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [events, setEvents] = useState<UserEvent[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [view, setView] = useState<ViewMode>("month");
  const [weekMode, setWeekMode] = useState<WeekMode>("timeline");
  const [selectedYmd, setSelectedYmd] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  });
  const [focusTraditional, setFocusTraditional] = useState<{
    year: number;
    month: number;
    isLeapMonth: boolean;
  } | null>(null);
  const [sheet, setSheet] = useState<SheetKind>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [editingEvent, setEditingEvent] = useState<UserEvent | null>(null);

  const locale = useMemo(
    () => (hydrated ? resolveLocale(settings) : settings.locale),
    [settings, hydrated],
  );

  useEffect(() => {
    (async () => {
      const raw = db ? await db.settings.get("app") : null;
      const s = await getSettings();
      // First visit: sync calendar system + week start from detected locale
      if (s.localeMode === "system") {
        const loc = detectSystemLocale(navigator.language);
        if (s.calendarSystem === "cn" && loc !== "en" && loc !== "zh-CN" && loc !== "zh-TW") {
          s.calendarSystem = defaultSystemForLocale(loc);
        }
        // Seed weekStart from locale only when unset in storage (never clobber a
        // manual Monday/Sunday choice already persisted by the user).
        if (!raw || !("weekStart" in raw)) {
          s.weekStart = defaultWeekStartForLocale(loc);
        }
        s.locale = loc;
      }
      setSettings(s);
      applyTheme(s.theme);
      setEvents(await listEvents());
      // Anchor selected date to today in the active calendar system timezone
      const { todayInSystem, toTraditional } = await import("@/lib/calendar-engine");
      const ymd = todayInSystem(s.calendarSystem);
      setSelectedYmd(ymd);
      const tr = toTraditional(ymd, s.calendarSystem);
      setFocusTraditional({
        year: tr.year,
        month: tr.month,
        isLeapMonth: tr.isLeapMonth,
      });
      setHydrated(true);
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    applyTheme(settings.theme);
    document.title = APP_NAMES[locale];
  }, [settings.theme, locale, hydrated]);

  const updateSettings = useCallback(async (patch: Partial<AppSettings>) => {
    // Language → auto-link calendar system + week start (still overridable later)
    if (patch.locale && patch.localeMode === "manual") {
      const nextLocale = patch.locale;
      const linked = defaultSystemForLocale(nextLocale);
      if (!patch.calendarSystem) patch = { ...patch, calendarSystem: linked };
      if (!patch.weekStart) {
        patch = {
          ...patch,
          weekStart: defaultWeekStartForLocale(nextLocale),
        };
      }
    }
    const next = await saveSettings(patch);
    setSettings(next);
  }, []);

  const refreshEvents = useCallback(async () => {
    setEvents(await listEvents());
  }, []);

  const upsertEvent = useCallback(async (e: UserEvent) => {
    await dbUpsertEvent(e);
    await refreshEvents();
  }, [refreshEvents]);

  const removeEvent = useCallback(async (id: string) => {
    await dbDeleteEvent(id);
    await refreshEvents();
  }, [refreshEvents]);

  const value: AppContextValue = {
    settings,
    locale,
    t: (key, vars) => translate(locale, key, vars),
    appName: APP_NAMES[locale],
    updateSettings,
    events,
    refreshEvents,
    upsertEvent,
    removeEvent,
    view,
    setView,
    weekMode,
    setWeekMode,
    selectedYmd,
    setSelectedYmd,
    focusTraditional,
    setFocusTraditional,
    sheet,
    openSheet: (s) => setSheet(s),
    closeSheet: () => setSheet(null),
    detailId,
    setDetailId,
    editingEvent,
    setEditingEvent,
    hydrated,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
