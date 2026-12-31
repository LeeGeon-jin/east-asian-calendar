"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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
  deleteEvent as dbDeleteEvent,
  getSettings,
  listEvents,
  saveSettings,
  upsertEvent as dbUpsertEvent,
  type AppSettings,
  type UserEvent,
} from "@/lib/db/schema";
import {
  defaultShowRokuyo,
  defaultShowSanfuShujiu,
  defaultShowSonEomneunNal,
  defaultSystemForLocale,
} from "@/lib/calendar-engine";
import {
  localeFromPathname,
  replaceUrlForLocale,
  resolveLocaleWithEntry,
  syncDocumentLocaleChrome,
} from "@/lib/locale-entries";
import { isAndroidNative } from "@/lib/native/platform";
import { getSettingsSubpageNav } from "@/lib/native/settings-nav";
import { withLinkedSanfuShujiu } from "@/lib/sanfu-shujiu-setting";
import { withLinkedSonEomneunNal } from "@/lib/son-eomneun-nal-setting";
import { withLinkedRokuyo } from "@/lib/rokuyo-setting";
import {
  resolvePackOkinawaAmami,
  withLinkedOkinawaAmami,
} from "@/lib/okinawa-amami-setting";
import { defaultWeekStartForLocale } from "@/lib/week-start";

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

export function AppProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [events, setEvents] = useState<UserEvent[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [entryLocale, setEntryLocale] = useState<Locale | null>(null);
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

  const locale = useMemo(() => {
    if (!hydrated) return settings.locale;
    return resolveLocaleWithEntry(
      settings,
      entryLocale,
      detectSystemLocale(navigator.language),
    );
  }, [settings, hydrated, entryLocale]);

  useEffect(() => {
    (async () => {
      const pathLocale = localeFromPathname(window.location.pathname);
      setEntryLocale(pathLocale);
      const s = await getSettings();
      // First visit / system mode: entry path wins over navigator when present;
      // a saved manual choice is left untouched (resolved later via localeMode).
      if (s.localeMode === "system") {
        const loc =
          pathLocale ?? detectSystemLocale(navigator.language);
        if (s.calendarSystem === "cn" && loc !== "en" && loc !== "zh-CN" && loc !== "zh-TW") {
          s.calendarSystem = defaultSystemForLocale(loc);
        }
        // No persisted row yet (shared DEFAULT_SETTINGS singleton) → seed weekStart,
        // 数伏/数九, 손 없는 날, and Rokuyo from the linked calendar system.
        if (s === DEFAULT_SETTINGS) {
          s.weekStart = defaultWeekStartForLocale(loc);
          if (!s.showSanfuShujiuManual) {
            s.showSanfuShujiu = defaultShowSanfuShujiu(s.calendarSystem);
          }
          if (!s.showSonEomneunNalManual) {
            s.showSonEomneunNal = defaultShowSonEomneunNal(s.calendarSystem);
          }
          if (!s.showRokuyoManual) {
            s.showRokuyo = defaultShowRokuyo(s.calendarSystem);
          }
        }
        s.locale = loc;
        // getSettings resolved this against the stored locale, not the device one.
        s.packOkinawaAmami = resolvePackOkinawaAmami(s);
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
    syncDocumentLocaleChrome(locale, window.location.pathname);
  }, [settings.theme, locale, hydrated]);

  // Manual language choice → sync the URL to that entry without remounting.
  useEffect(() => {
    if (!hydrated || isAndroidNative()) return;
    if (settings.localeMode !== "manual") return;
    replaceUrlForLocale(settings.locale);
    setEntryLocale(settings.locale);
  }, [hydrated, settings.localeMode, settings.locale]);

  // Android shell only; every effect below is a no-op on the web.
  const system = settings.calendarSystem;
  const nativeRef = useRef({ sheet, view, sync: { events, system, locale } });
  useEffect(() => {
    nativeRef.current = { sheet, view, sync: { events, system, locale } };
  });

  useEffect(() => {
    if (isAndroidNative()) document.documentElement.dataset.platform = "android";
  }, []);

  useEffect(() => {
    if (!hydrated || !isAndroidNative()) return;
    let disposed = false;
    let removeShell: (() => void) | undefined;
    void (async () => {
      const { installAndroidShell, syncAndroidData } = await import(
        "@/lib/native/bootstrap"
      );
      if (disposed) return;
      removeShell = installAndroidShell({
        getBackHandlers: () => ({
          ...getSettingsSubpageNav(),
          sheet: nativeRef.current.sheet,
          closeSheet: () => {
            setEditingEvent(null);
            setSheet(null);
          },
          view: nativeRef.current.view,
          setView,
        }),
        onResume: () => void syncAndroidData(nativeRef.current.sync),
      });
    })();
    return () => {
      disposed = true;
      removeShell?.();
    };
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated || !isAndroidNative()) return;
    void import("@/lib/native/bootstrap").then((m) =>
      m.syncAndroidData({ events, system, locale }),
    );
  }, [hydrated, events, system, locale]);

  useEffect(() => {
    if (!hydrated || !isAndroidNative()) return;
    void import("@/lib/native/bootstrap").then((m) => m.syncSystemBars());
  }, [hydrated, settings.theme]);

  const updateSettings = useCallback(async (patch: Partial<AppSettings>) => {
    // Language → auto-link calendar system + week start (still overridable later)
    if (patch.locale && patch.localeMode === "manual") {
      const loc = patch.locale;
      const linked = defaultSystemForLocale(loc);
      if (!patch.calendarSystem) patch = { ...patch, calendarSystem: linked };
      const linkedWeek = defaultWeekStartForLocale(loc);
      if (!patch.weekStart) patch = { ...patch, weekStart: linkedWeek };
    }
    // Keep the stored locale current for locale-linked defaults: entry path
    // wins over navigator while localeMode is still "system".
    if ((patch.localeMode ?? settings.localeMode) === "system") {
      const pathLocale = localeFromPathname(window.location.pathname);
      patch = {
        ...patch,
        locale: pathLocale ?? detectSystemLocale(navigator.language),
      };
    }
    // Calendar system → 数伏/数九, 손 없는 날 & Rokuyo defaults unless manually overridden
    patch = withLinkedSanfuShujiu(settings, patch);
    patch = withLinkedSonEomneunNal(settings, patch);
    patch = withLinkedRokuyo(settings, patch);
    patch = withLinkedOkinawaAmami(settings, patch);
    const next = await saveSettings(patch);
    setSettings(next);
  }, [settings]);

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
