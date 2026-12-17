export type SlotRect = {
  left: number;
  top: number;
  width: number;
};

export type StagePose = {
  x: number;
  y: number;
  width: number;
};

export function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Cubic ease-in-out matching CSS --ease-inout (cubic-bezier(0.65, 0, 0.35, 1)). */
export function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/** Scroll perch progress over the first half viewport (0 at top, 1 at 0.5 * innerHeight). */
export function perchProgress(scrollY: number, innerHeight: number): number {
  if (innerHeight <= 0) return 0;
  return clamp(scrollY / (innerHeight * 0.5), 0, 1);
}

/** Converts a cached document-space hero slot rect into viewport coordinates without reflow. */
export function heroRectAtScroll(docRect: SlotRect, scrollY: number, scrollX = 0): SlotRect {
  return {
    left: docRect.left - scrollX,
    top: docRect.top - scrollY,
    width: docRect.width,
  };
}

/** Interpolates x, y, and width between hero and header slots (width, never scale, keeps strokes crisp). */
export function interpolateRect(
  from: SlotRect,
  to: SlotRect,
  progress: number,
  reducedMotion = false,
): StagePose {
  const p = clamp(progress, 0, 1);
  const t = reducedMotion ? (p >= 1 ? 1 : 0) : easeInOutCubic(p);
  return {
    x: lerp(from.left, to.left, t),
    y: lerp(from.top, to.top, t),
    width: lerp(from.width, to.width, t),
  };
}

/** Bounded unit-direction pupil offset in SVG user units (max 1.5 px). */
export function pupilOffset(
  pointerX: number,
  pointerY: number,
  centerX: number,
  centerY: number,
  maxOffset = 1.5,
): { x: number; y: number } {
  const dx = pointerX - centerX;
  const dy = pointerY - centerY;
  const mag = Math.hypot(dx, dy);
  if (mag === 0) return { x: 0, y: 0 };
  return {
    x: (dx / mag) * maxOffset,
    y: (dy / mag) * maxOffset,
  };
}
