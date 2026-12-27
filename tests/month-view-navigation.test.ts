import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SETTINGS } from "@/lib/db/schema";
import { toTraditional } from "@/lib/calendar-engine";
import {
  traditionalMonthKey,
  type TraditionalMonthKey,
} from "@/lib/month-scroll";

type Props = Record<string, unknown>;
interface Element {
  type: string;
  props: Props;
}
interface Hook {
  value?: unknown;
  deps?: readonly unknown[];
  cleanup?: () => void;
  effect?: () => void | (() => void);
  layout?: boolean;
}
interface FakeNode {
  dataset: Record<string, string>;
  getBoundingClientRect: () => { top: number; bottom: number };
  querySelector: () => FakeNode;
  scrollIntoView: (options: { block: string; behavior: string }) => void;
}

const harness = vi.hoisted(() => ({
  hooks: [] as Hook[],
  cursor: 0,
  dirty: false,
  pending: [] as Hook[],
  app: {} as Record<string, unknown>,
}));

vi.mock("react", () => {
  function slot(): Hook {
    const i = harness.cursor++;
    return (harness.hooks[i] ??= {});
  }
  function changed(a?: readonly unknown[], b?: readonly unknown[]) {
    return !a || !b || a.length !== b.length || a.some((v, i) => !Object.is(v, b[i]));
  }
  function effect(layout: boolean) {
    return (fn: () => void | (() => void), deps?: readonly unknown[]) => {
      const h = slot();
      if (!h.effect || changed(h.deps, deps)) {
        h.effect = fn;
        h.deps = deps;
        h.layout = layout;
        harness.pending.push(h);
      }
    };
  }
  return {
    useState(initial: unknown) {
      const h = slot();
      if (!("value" in h)) {
        const value =
          typeof initial === "function" ? (initial as () => unknown)() : initial;
        h.value = value;
      }
      const setters = h as Hook & { set?: (next: unknown) => void };
      setters.set ??= (next: unknown) => {
        const value =
          typeof next === "function"
            ? (next as (prev: unknown) => unknown)(h.value)
            : next;
        if (!Object.is(value, h.value)) {
          h.value = value;
          harness.dirty = true;
        }
      };
      return [h.value, setters.set];
    },
    useRef(initial: unknown) {
      const h = slot();
      if (!h.value) h.value = { current: initial };
      return h.value;
    },
    useCallback(fn: unknown, deps: readonly unknown[]) {
      const h = slot();
      if (!h.value || changed(h.deps, deps)) {
        h.value = fn;
        h.deps = deps;
      }
      return h.value;
    },
    useEffect: effect(false),
    useLayoutEffect: effect(true),
  };
});

vi.mock("@/app/providers", () => ({ useApp: () => harness.app }));

import { MonthView } from "@/components/month/MonthView";

const TODAY = "2026-12-27";
const MONTH_HEIGHT = 500;
const month = (year: number, m: number, isLeapMonth = false): TraditionalMonthKey => ({
  year,
  month: m,
  isLeapMonth,
});

function walk(node: unknown, visit: (el: Element) => void) {
  if (Array.isArray(node)) {
    node.forEach((child) => walk(child, visit));
  } else if (node && typeof node === "object" && "props" in node) {
    const el = node as Element;
    visit(el);
    walk(el.props.children, visit);
  }
}

let frames: Map<number, FrameRequestCallback>;
let nextFrame: number;
let timers: Map<number, () => void>;
let active: ReturnType<typeof mount> | null = null;

function mount(initial: TraditionalMonthKey, initialToken = 1, strict = false) {
  let focus = initial;
  let scrollToken = initialToken;
  let visible = "";
  let scrollTop = 0;
  let animation: number | null = null;
  let sections: FakeNode[] = [];
  const listeners = new Set<() => void>();
  const focusScrolls: string[] = [];

  const root = {
    clientHeight: 600,
    get scrollHeight() {
      return sections.length * MONTH_HEIGHT;
    },
    get scrollTop() {
      return scrollTop;
    },
    set scrollTop(value: number) {
      // Assigning scrollTop interrupts an in-progress smooth scroll.
      animation = null;
      scrollTop = value;
    },
    getBoundingClientRect: () => ({ top: 0, bottom: 600 }),
    querySelectorAll: () => sections,
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  };

  function runEffect(h: Hook) {
    h.cleanup?.();
    h.cleanup = undefined;
    const cleanup = h.effect?.();
    if (cleanup) h.cleanup = cleanup;
  }

  function render(single = false) {
    for (let pass = 0; pass < 20; pass++) {
      harness.cursor = 0;
      harness.dirty = false;
      harness.app = {
        settings: { ...DEFAULT_SETTINGS, calendarSystem: "cn" },
        locale: "en",
        t: (key: string) => key,
        events: [],
        selectedYmd: TODAY,
        focusTraditional: focus,
        setFocusTraditional: (next: TraditionalMonthKey) => {
          focus = next;
        },
      };
      const tree = MonthView({
        onOpenDay: () => {},
        onOpenDetail: () => {},
        onVisibleMonthChange: (next) => {
          visible = traditionalMonthKey(next);
        },
        scrollToken,
      });

      const nextSections: FakeNode[] = [];
      walk(tree, (el) => {
        const ref = el.props.ref as { current: unknown } | undefined;
        if (String(el.props.className ?? "").startsWith("calendar-scroll")) {
          if (ref) ref.current = root;
        }
        if (el.type !== "section") return;
        const key = String(el.props["data-month-key"]);
        const index = nextSections.length;
        const section: FakeNode = {
          dataset: { monthKey: key },
          getBoundingClientRect: () => ({
            top: index * MONTH_HEIGHT - scrollTop,
            bottom: (index + 1) * MONTH_HEIGHT - scrollTop,
          }),
          querySelector: () => label,
          scrollIntoView: ({ behavior }) => {
            focusScrolls.push(key);
            const target = index * MONTH_HEIGHT;
            if (behavior === "smooth") {
              scrollTop = 10;
              animation = target;
            } else {
              scrollTop = target;
            }
          },
        };
        const label: FakeNode = {
          ...section,
          getBoundingClientRect: () => {
            const rect = section.getBoundingClientRect();
            const top = Math.min(Math.max(rect.top, 0), rect.bottom - 30);
            return { top, bottom: top + 30 };
          },
        };
        if (ref) ref.current = section;
        walk(el.props.children, (child) => {
          if (child.type === "button" && child.props.ref) {
            const dayRef = child.props.ref as { current: unknown };
            dayRef.current = {
              ...section,
              scrollIntoView: ({ behavior }: { behavior: string }) => {
                focusScrolls.push(key);
                // Center a day near the beginning of today's month.
                const target = index * MONTH_HEIGHT - 47;
                if (behavior === "smooth") {
                  scrollTop = 10;
                  animation = target;
                } else {
                  scrollTop = target;
                }
              },
            };
          }
        });
        nextSections.push(section);
      });
      sections = nextSections;

      const pending = harness.pending.splice(0);
      pending.filter((h) => h.layout).forEach(runEffect);
      const passive = pending.filter((h) => !h.layout);
      passive.forEach((h) => {
        h.cleanup?.();
        h.cleanup = undefined;
      });
      passive.forEach(runEffect);
      if (single || !harness.dirty) return;
    }
    throw new Error("MonthView did not settle");
  }

  function flushFrames() {
    const current = [...frames.values()];
    frames.clear();
    current.forEach((fn) => fn(0));
    if (harness.dirty) render();
  }

  function flushTimers() {
    const current = [...timers.values()];
    timers.clear();
    current.forEach((fn) => fn());
    if (harness.dirty) render();
  }

  function settle() {
    flushFrames();
    // Run scroll checks while the smooth animation is still near the top.
    flushFrames();
    flushFrames();
    if (animation !== null) {
      scrollTop = animation;
      animation = null;
      listeners.forEach((fn) => fn());
    }
    flushFrames();
    flushTimers();
    flushTimers();
    flushFrames();
  }

  // Allow the first animation frame to run before React commits the
  // window rebuild scheduled by the mount effect.
  render(true);
  if (strict) {
    for (const h of harness.hooks) {
      h.cleanup?.();
      h.cleanup = undefined;
    }
    harness.hooks.filter((h) => h.effect && h.layout).forEach(runEffect);
    harness.hooks.filter((h) => h.effect && !h.layout).forEach(runEffect);
    if (harness.dirty) render();
  }

  return {
    settle,
    flushFrames,
    render,
    keys: () => sections.map((s) => s.dataset.monthKey),
    header: () => visible,
    focusScrolls,
    top: () => {
      const index = Math.floor((scrollTop + 1) / MONTH_HEIGHT);
      return sections[index]?.dataset.monthKey;
    },
    position: () => ({
      key: sections[Math.floor(scrollTop / MONTH_HEIGHT)]?.dataset.monthKey,
      offset: scrollTop % MONTH_HEIGHT,
    }),
    navigate(next: TraditionalMonthKey, increment = true) {
      focus = next;
      if (increment) scrollToken++;
      render();
    },
    scrollTo(value: number) {
      scrollTop = value;
      listeners.forEach((fn) => fn());
      flushFrames();
      flushFrames();
    },
    unmount() {
      harness.hooks.forEach((h) => h.cleanup?.());
    },
  };
}

beforeEach(() => {
  vi.stubGlobal("React", {
    createElement: (type: string, props: Props | null, ...children: unknown[]) => ({
      type,
      props: { ...props, children },
    }),
  });
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(`${TODAY}T04:00:00Z`));
  harness.hooks = [];
  harness.cursor = 0;
  harness.dirty = false;
  harness.pending = [];
  frames = new Map();
  timers = new Map();
  nextFrame = 1;
  vi.stubGlobal("requestAnimationFrame", (fn: FrameRequestCallback) => {
    const id = nextFrame++;
    frames.set(id, fn);
    return id;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
  vi.stubGlobal("setTimeout", (fn: () => void) => {
    const id = nextFrame++;
    timers.set(id, fn);
    return id;
  });
  vi.stubGlobal("clearTimeout", (id: number) => timers.delete(id));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  active?.unmount();
  active = null;
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("MonthView navigation", () => {
  it.each([
    ["another year", month(2027, 1)],
    ["a leap month", month(2025, 6, true)],
    ["the month after a leap month", month(2025, 7)],
  ])("opens %s from the year view", (_name, target) => {
    active = mount(target);
    active.settle();
    expect(active.top()).toBe(traditionalMonthKey(target));
    expect(active.header()).toBe(traditionalMonthKey(target));
    expect(active.keys()).toHaveLength(6);
  });

  it("keeps today's month in the header until the user scrolls", () => {
    const tr = toTraditional(TODAY, "cn");
    const today = month(tr.year, tr.month, tr.isLeapMonth);
    active = mount(today);
    active.settle();
    expect(active.header()).toBe(traditionalMonthKey(today));

    active.scrollTo(3 * MONTH_HEIGHT);
    expect(active.header()).toBe(active.keys()[3]);
  });

  it("focuses the requested month on initial load under Strict Mode", () => {
    const target = month(2027, 3);
    active = mount(target, 0, true);
    active.settle();
    expect(active.top()).toBe("2027-3-0");
    expect(active.header()).toBe("2027-3-0");
    expect(active.focusScrolls).toEqual(["2027-3-0"]);
  });

  it("supports subsequent navigation and repeated navigation to the same month", () => {
    active = mount(month(2027, 1));
    active.settle();

    active.navigate(month(2025, 6, true), false);
    active.settle();
    expect(active.top()).toBe("2025-6-1");

    active.scrollTo(3 * MONTH_HEIGHT);
    active.navigate(month(2025, 6, true));
    active.settle();
    expect(active.top()).toBe("2025-6-1");
    expect(active.header()).toBe("2025-6-1");

    active.navigate(month(2025, 6, true));
    active.settle();
    expect(active.top()).toBe("2025-6-1");
    expect(active.focusScrolls).toEqual([
      "2027-1-0",
      "2025-6-1",
      "2025-6-1",
      "2025-6-1",
    ]);
  });

  it("preserves the visible position while expanding in both directions", () => {
    active = mount(month(2027, 1), 1, true);
    active.settle();
    const initialCount = active.keys().length;

    active.scrollTo(0);
    expect(active.keys()).toHaveLength(initialCount + 4);
    expect(active.position()).toEqual({ key: "2026-11-0", offset: 0 });

    active.scrollTo(active.keys().length * MONTH_HEIGHT - 600);
    expect(active.keys()).toHaveLength(initialCount + 8);
    expect(active.top()).toBe("2027-3-0");
    expect(active.focusScrolls).toEqual(["2027-1-0"]);
  });
});
