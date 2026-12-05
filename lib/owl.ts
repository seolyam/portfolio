export type LidState = "day" | "night" | "closed";

export type LidPair = {
  readonly left: string;
  readonly right: string;
};

export const OWL_VIEWBOX = "8 38 184 124";

export const OWL_PATHS = {
  arm: "M14 46 C46 68 70 86 90 100 L86 113 C64 101 38 70 14 46 Z",
  beak: "M86 100 C90 96 95 98 100 106 C105 98 110 96 114 100 C116 108 110 124 100 150 C90 124 84 108 86 100 Z",
} as const;

export const OWL_EYES = {
  left: {
    cx: 66,
    cy: 111,
    r: 15,
    pupil: { cx: 69.5, cy: 114, r: 4.5 },
  },
  right: {
    cx: 134,
    cy: 111,
    r: 15,
    pupil: { cx: 130.5, cy: 114, r: 4.5 },
  },
} as const;

/**
 * Lid clip-path polygons in the 200x200 coordinate space.
 * Day = S2 (intense), Night = S3 (fierce), Closed = below eye bottom (y >= 126) for 404 / blinks.
 */
export const OWL_LIDS: Record<LidState, LidPair> = {
  day: {
    left: "36,90.5 96,123.5 96,151 36,151",
    right: "104,123.5 164,90.5 164,151 104,151",
  },
  night: {
    left: "36,85.5 96,136.5 96,151 36,151",
    right: "104,136.5 164,85.5 164,151 104,151",
  },
  closed: {
    left: "36,130 96,151 96,151 36,151",
    right: "104,151 164,130 164,151 104,151",
  },
};

export function parsePolygonPoints(points: string): Array<[number, number]> {
  return points
    .trim()
    .split(/\s+/)
    .map((pair) => {
      const [x, y] = pair.split(",").map(Number);
      return [x, y] as [number, number];
    });
}
