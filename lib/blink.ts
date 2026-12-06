import { clamp, lerp } from "./perch";

export const BLINK_MIN_MS = 9000;
export const BLINK_MAX_MS = 14000;
export const BLINK_CLOSE_S = 0.09;
export const BLINK_OPEN_S = 0.16;
export const LID_CLOSED_Y = 34;

export const GLANCE_MIN_MS = 4000;
export const GLANCE_MAX_MS = 6000;
export const GLANCE_MOVE_S = 0.6;
export const GLANCE_HOLD_S = 0.4;
export const GLANCE_MAX_OFFSET = 1.5;

/** Next idle blink interval in milliseconds, bounded to [9000, 14000]. */
export function nextBlinkDelay(random: () => number = Math.random): number {
  return BLINK_MIN_MS + clamp(random(), 0, 1) * (BLINK_MAX_MS - BLINK_MIN_MS);
}

/** Next idle glance interval in milliseconds, bounded to [4000, 6000]. */
export function nextGlanceDelay(random: () => number = Math.random): number {
  return GLANCE_MIN_MS + clamp(random(), 0, 1) * (GLANCE_MAX_MS - GLANCE_MIN_MS);
}

/** Random pupil glance offset within a circle of radius maxOffset (default 1.5 px). */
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
