import { clamp } from "./perch";

/** Gap kept between the preview and the row text, arrow column and header, in px. */
const GAP = 16;
const HEADER_GAP = 12;

export type PeekLayout = {
  list: { top: number; right: number; bottom: number };
  /** Vertical centre of the hovered row. */
  rowCenterY: number;
  /** Rightmost edge of any row description. */
  textRight: number;
  /** Left edge of the arrow column. */
  arrowLeft: number;
  box: { width: number; height: number };
  headerBottom: number;
  viewportHeight: number;
};

/**
 * Where the work preview sits: x is its left edge, y its centre. It prefers the space just left
 * of the arrows, else covers the arrows. Null when it can't fit without covering row text.
 */
export function peekAnchor(l: PeekLayout): { x: number; y: number } | null {
  const minX = l.textRight + GAP;
  const maxX = l.list.right - l.box.width;
  if (l.textRight <= 0 || minX > maxX) return null;

  // Centred on the row, clamped inside the list and below the header.
  const half = l.box.height / 2;
  const minY = Math.max(l.list.top, l.headerBottom + HEADER_GAP) + half;
  const maxY = Math.min(l.list.bottom, l.viewportHeight - GAP) - half;
  return {
    x: clamp(l.arrowLeft - l.box.width - GAP, minX, maxX),
    y: minY <= maxY ? clamp(l.rowCenterY, minY, maxY) : l.rowCenterY,
  };
}
