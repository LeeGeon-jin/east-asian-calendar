"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  SWIPE_ANIMATION_MS,
  SWIPE_EASING,
  SWIPE_HORIZONTAL_BIAS,
  SWIPE_LOCK_PX,
  SWIPE_THRESHOLD_PX,
  SWIPE_VELOCITY_PX_PER_MS,
  commitTrackOffset,
  decideSwipeAxis,
  resolveSwipeCommit,
  type SwipeAxis,
} from "@/lib/horizontal-swipe";

export type HorizontalSwipeHandlers = {
  onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
  onPointerMove: (e: ReactPointerEvent<HTMLElement>) => void;
  onPointerUp: (e: ReactPointerEvent<HTMLElement>) => void;
  onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => void;
};

export type UseHorizontalSwipeOptions = {
  /** Called after the settle animation (or immediately under reduced motion). */
  onCommit: (direction: -1 | 1) => void;
  /** When this changes outside a settle, silently re-center the track. */
  contentKey?: string;
  enabled?: boolean;
  /** Yield to native vertical scrolling when |dy| dominates. */
  allowVerticalScroll?: boolean;
  thresholdPx?: number;
  velocityThreshold?: number;
  lockPx?: number;
  horizontalBias?: number;
  animationMs?: number;
};

export type UseHorizontalSwipeResult = {
  containerRef: React.RefObject<HTMLDivElement | null>;
  trackRef: React.RefObject<HTMLDivElement | null>;
  handlers: HorizontalSwipeHandlers;
  trackStyle: CSSProperties;
  containerStyle: CSSProperties;
};

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * iOS Calendar–style 3-pane horizontal swipe.
 * Track starts at `translate3d(-100%, 0, 0)` (center pane). During drag the
 * track follows the finger 1:1; on release it settles to ±100% pane width or
 * springs back to 0, then resets silently after commit.
 */
export function useHorizontalSwipe(
  options: UseHorizontalSwipeOptions,
): UseHorizontalSwipeResult {
  const {
    onCommit,
    contentKey,
    enabled = true,
    allowVerticalScroll = true,
    thresholdPx = SWIPE_THRESHOLD_PX,
    velocityThreshold = SWIPE_VELOCITY_PX_PER_MS,
    lockPx = SWIPE_LOCK_PX,
    horizontalBias = SWIPE_HORIZONTAL_BIAS,
    animationMs = SWIPE_ANIMATION_MS,
  } = options;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const onCommitRef = useRef(onCommit);
  onCommitRef.current = onCommit;

  const axisRef = useRef<SwipeAxis>("undecided");
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const lastXRef = useRef(0);
  const lastTRef = useRef(0);
  const velocityRef = useRef(0);
  const dxRef = useRef(0);
  const pointerIdRef = useRef<number | null>(null);
  const settlingRef = useRef(false);
  const suppressClickRef = useRef(false);
  const animTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAnimTimer = useCallback(() => {
    if (animTimerRef.current != null) {
      clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
  }, []);

  const applyTrackTransform = useCallback(
    (offsetPx: number, withTransition: boolean) => {
      const track = trackRef.current;
      if (!track) return;
      track.style.willChange = "transform";
      track.style.transition = withTransition
        ? `transform ${animationMs}ms ${SWIPE_EASING}`
        : "none";
      track.style.transform = `translate3d(calc(-100% + ${offsetPx}px), 0, 0)`;
    },
    [animationMs],
  );

  const resetTrackSilent = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    track.style.transition = "none";
    track.style.transform = "translate3d(-100%, 0, 0)";
    void track.offsetWidth;
  }, []);

  const finishSettle = useCallback(
    (commit: -1 | 0 | 1) => {
      settlingRef.current = false;
      dxRef.current = 0;
      axisRef.current = "undecided";
      if (commit !== 0) {
        onCommitRef.current(commit);
      }
      resetTrackSilent();
    },
    [resetTrackSilent],
  );

  const settle = useCallback(
    (commit: -1 | 0 | 1) => {
      clearAnimTimer();
      const paneWidth = containerRef.current?.clientWidth ?? 0;
      const target = commitTrackOffset(commit, paneWidth);
      const reduced = prefersReducedMotion();

      if (reduced || paneWidth <= 0) {
        finishSettle(commit);
        return;
      }

      settlingRef.current = true;
      applyTrackTransform(target, true);
      animTimerRef.current = setTimeout(() => {
        animTimerRef.current = null;
        finishSettle(commit);
      }, animationMs);
    },
    [animationMs, applyTrackTransform, clearAnimTimer, finishSettle],
  );

  useEffect(() => () => clearAnimTimer(), [clearAnimTimer]);

  // Re-center when external content identity changes (e.g. day tap).
  useEffect(() => {
    if (settlingRef.current) return;
    resetTrackSilent();
  }, [contentKey, resetTrackSilent]);

  // Swallow the synthetic click that follows a real horizontal drag.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onClickCapture = (e: MouseEvent) => {
      if (!suppressClickRef.current) return;
      e.preventDefault();
      e.stopPropagation();
      suppressClickRef.current = false;
    };
    el.addEventListener("click", onClickCapture, true);
    return () => el.removeEventListener("click", onClickCapture, true);
  }, []);

  const endGesture = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (pointerIdRef.current !== e.pointerId) return;
      const el = e.currentTarget;
      if (el.hasPointerCapture?.(e.pointerId)) {
        el.releasePointerCapture(e.pointerId);
      }
      pointerIdRef.current = null;

      if (settlingRef.current) return;

      const axis = axisRef.current;
      axisRef.current = "undecided";

      if (axis !== "horizontal") {
        dxRef.current = 0;
        suppressClickRef.current = false;
        return;
      }

      if (Math.abs(dxRef.current) >= lockPx) {
        suppressClickRef.current = true;
      }

      const commit = resolveSwipeCommit(dxRef.current, velocityRef.current, {
        thresholdPx,
        velocityThreshold,
      });
      settle(commit);
    },
    [lockPx, settle, thresholdPx, velocityThreshold],
  );

  const handlers: HorizontalSwipeHandlers = {
    onPointerDown(e) {
      if (!enabled || settlingRef.current) return;
      if (e.button !== 0 && e.pointerType === "mouse") return;
      clearAnimTimer();
      pointerIdRef.current = e.pointerId;
      axisRef.current = "undecided";
      startXRef.current = e.clientX;
      startYRef.current = e.clientY;
      lastXRef.current = e.clientX;
      lastTRef.current = e.timeStamp;
      velocityRef.current = 0;
      dxRef.current = 0;
      suppressClickRef.current = false;
      applyTrackTransform(0, false);
    },
    onPointerMove(e) {
      if (!enabled || pointerIdRef.current !== e.pointerId) return;
      if (settlingRef.current) return;

      const dx = e.clientX - startXRef.current;
      const dy = e.clientY - startYRef.current;
      const dt = Math.max(1, e.timeStamp - lastTRef.current);
      const instantV = (e.clientX - lastXRef.current) / dt;
      velocityRef.current = velocityRef.current * 0.6 + instantV * 0.4;
      lastXRef.current = e.clientX;
      lastTRef.current = e.timeStamp;

      if (axisRef.current === "undecided") {
        const next = decideSwipeAxis(dx, dy, {
          lockPx,
          horizontalBias,
          allowVertical: allowVerticalScroll,
        });
        if (next === "undecided") return;
        axisRef.current = next;
        if (next === "vertical") {
          pointerIdRef.current = null;
          return;
        }
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }

      if (axisRef.current !== "horizontal") return;

      e.preventDefault();
      dxRef.current = dx;
      applyTrackTransform(dx, false);
    },
    onPointerUp: endGesture,
    onPointerCancel: endGesture,
  };

  // Track is 100% of the container; each pane is also 100% (flex-basis).
  // translate -100% is therefore one pane width (relative to the track box).
  const trackStyle: CSSProperties = {
    display: "flex",
    width: "100%",
    transform: "translate3d(-100%, 0, 0)",
    willChange: "transform",
    backfaceVisibility: "hidden",
  };

  const containerStyle: CSSProperties = {
    overflow: "hidden",
    touchAction: allowVerticalScroll ? "pan-y" : "none",
    position: "relative",
  };

  return {
    containerRef,
    trackRef,
    handlers,
    trackStyle,
    containerStyle,
  };
}
