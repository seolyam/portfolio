import { clamp, lerp } from "./perch";

export const BLINK_MIN_MS = 9000;
export const BLINK_MAX_MS = 14000;
export const BLINK_CLOSE_S = 0.09;
export const BLINK_OPEN_S = 0.16;
export const LID_CLOSED_Y = 34;

export const GLANCE_MIN_MS = 2500;
export const GLANCE_MAX_MS = 4500;
/** First glance after the intro lands, so a still visitor sees the owl is alive. */
export const GLANCE_FIRST_MS = 1200;
export const GLANCE_MOVE_S = 0.6;
export const GLANCE_HOLD_S = 0.4;
export const GLANCE_MAX_OFFSET = 3;
/** Pupil scale while a watched element (a work row) is hovered or focused. */
export const PUPIL_DILATE_SCALE = 1.3;

/** Next idle blink interval in milliseconds, bounded to [9000, 14000]. */
export function nextBlinkDelay(random: () => number = Math.random): number {
  return BLINK_MIN_MS + clamp(random(), 0, 1) * (BLINK_MAX_MS - BLINK_MIN_MS);
}

/** Next idle glance interval in milliseconds, bounded to [GLANCE_MIN_MS, GLANCE_MAX_MS]. */
export function nextGlanceDelay(random: () => number = Math.random): number {
  return GLANCE_MIN_MS + clamp(random(), 0, 1) * (GLANCE_MAX_MS - GLANCE_MIN_MS);
}

/** Random pupil glance offset within a circle of radius maxOffset (default GLANCE_MAX_OFFSET). */
export function nextGlanceTarget(
  maxOffset = GLANCE_MAX_OFFSET,
  random: () => number = Math.random,
): { x: number; y: number } {
  const limit = Math.max(0, maxOffset);
  if (limit === 0) return { x: 0, y: 0 };
  const angle = clamp(random(), 0, 1) * Math.PI * 2;
  const radius = lerp(limit * 0.55, limit, clamp(random(), 0, 1));
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
  };
}
