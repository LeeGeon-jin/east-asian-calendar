import { addGregorianDays } from "@/lib/calendar-engine";

/** Default lock distance before axis is decided (px). */
export const SWIPE_LOCK_PX = 8;

/** Horizontal must beat vertical by this factor to claim the gesture. */
export const SWIPE_HORIZONTAL_BIAS = 1.15;

/** Distance threshold to commit a swipe (px). */
export const SWIPE_THRESHOLD_PX = 48;

/** Flick velocity threshold (px/ms). */
export const SWIPE_VELOCITY_PX_PER_MS = 0.35;

/** Settle animation duration (ms). */
export const SWIPE_ANIMATION_MS = 240;

/** Settle easing curve (iOS-like). */
export const SWIPE_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";

export type SwipeAxis = "undecided" | "horizontal" | "vertical";

/**
 * Decide gesture axis after the first ~lockPx of movement.
 * When `allowVertical` is false, any movement past lockPx that is not
 * clearly vertical still prefers horizontal (week strip).
 */
export function decideSwipeAxis(
  dx: number,
  dy: number,
  options?: {
    lockPx?: number;
    horizontalBias?: number;
    allowVertical?: boolean;
  },
): SwipeAxis {
  const lockPx = options?.lockPx ?? SWIPE_LOCK_PX;
  const bias = options?.horizontalBias ?? SWIPE_HORIZONTAL_BIAS;
  const allowVertical = options?.allowVertical ?? true;
  const adx = Math.abs(dx);
  const ady = Math.abs(dy);

  if (Math.hypot(dx, dy) < lockPx) return "undecided";

  if (adx > ady * bias) return "horizontal";
  if (ady > adx) return allowVertical ? "vertical" : "horizontal";
  // Near-diagonal: prefer horizontal when vertical scroll is not allowed.
  return allowVertical ? "undecided" : "horizontal";
}

/**
 * Returns date-step sign for a finished gesture:
 * - `1`  → swipe left  → next pane  → `selected ± stepDays`
 * - `-1` → swipe right → previous pane
 * - `0`  → spring back
 *
 * Velocity is signed like `dx` (positive = finger moved right).
 */
export function resolveSwipeCommit(
  dx: number,
  velocityPxPerMs: number,
  options?: {
    thresholdPx?: number;
    velocityThreshold?: number;
  },
): -1 | 0 | 1 {
  const thresholdPx = options?.thresholdPx ?? SWIPE_THRESHOLD_PX;
  const velocityThreshold =
    options?.velocityThreshold ?? SWIPE_VELOCITY_PX_PER_MS;

  const distanceHit = Math.abs(dx) >= thresholdPx;
  const velocityHit = Math.abs(velocityPxPerMs) > velocityThreshold;

  if (!distanceHit && !velocityHit) return 0;

  // Prefer velocity direction when a flick dominates a small displacement.
  if (velocityHit && Math.abs(velocityPxPerMs) >= Math.abs(dx) / 120) {
    return velocityPxPerMs < 0 ? 1 : -1;
  }
  if (dx === 0) {
    return velocityPxPerMs < 0 ? 1 : velocityPxPerMs > 0 ? -1 : 0;
  }
  return dx < 0 ? 1 : -1;
}

/** Shift a `YYYY-MM-DD` Gregorian date by `delta` calendar days (UTC). */
export function addDaysYmd(ymd: string, delta: number): string {
  return addGregorianDays(ymd, delta);
}

/** Apply a swipe commit sign to a date (`stepDays` is typically 1 or 7). */
export function stepDateBySwipe(
  ymd: string,
  commit: -1 | 0 | 1,
  stepDays: number,
): string {
  if (commit === 0 || stepDays === 0) return ymd;
  return addGregorianDays(ymd, commit * stepDays);
}

/** Target track offset (px) for a commit animation relative to center pane. */
export function commitTrackOffset(
  commit: -1 | 0 | 1,
  paneWidthPx: number,
): number {
  if (commit === 0) return 0;
  // Swipe left (commit +1) slides track further left → more negative offset.
  return commit > 0 ? -paneWidthPx : paneWidthPx;
}
