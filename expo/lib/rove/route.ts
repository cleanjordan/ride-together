// Street geometry on the map picture, in its own pixels (1152 × 1440).
export type Pt = { x: number; y: number };

export const MAP_W = 1152;
export const MAP_H = 1440;

export const PICKUP: Pt = { x: 330, y: 440 };
/** The driver's way to the pickup. */
export const APPROACH: Pt[] = [{ x: 60, y: 515 }, PICKUP];
const FULL: Pt[] = [PICKUP, { x: 520, y: 400 }, { x: 690, y: 580 }, { x: 880, y: 770 }, { x: 1030, y: 791 }];
export const NEARBY: Pt[] = [{ x: 330, y: 200 }, { x: 605, y: 490 }, { x: 880, y: 770 }, { x: 150, y: 490 }];

/** Distance along the line at each point, from 0 to 1. */
export function stops(path: Pt[]): number[] {
  const lengths = [0];
  for (let i = 1; i < path.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y));
  }
  const total = lengths[lengths.length - 1] || 1;
  return lengths.map((l) => l / total);
}

/** The street route from the pickup, longer for farther places. */
export function tripPath(km: number): Pt[] {
  const share = Math.min(1, Math.max(0.35, km / 14));
  const at = stops(FULL);
  const out: Pt[] = [FULL[0]];
  for (let i = 1; i < FULL.length; i++) {
    if (at[i] <= share) {
      out.push(FULL[i]);
      continue;
    }
    const k = (share - at[i - 1]) / (at[i] - at[i - 1]);
    out.push({ x: FULL[i - 1].x + (FULL[i].x - FULL[i - 1].x) * k, y: FULL[i - 1].y + (FULL[i].y - FULL[i - 1].y) * k });
    break;
  }
  return out;
}
