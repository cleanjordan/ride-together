// A demo trip's timeline, worked out from when it was requested, so leaving and coming back lands in the right place.
export const MATCH_MS = 4000;
export const ARRIVE_MS = 12000;
export const RIDE_MS = 20000;

export type Phase = "matching" | "arriving" | "riding" | "arrived";

export function phaseAt(elapsed: number): { phase: Phase; t: number } {
  if (elapsed < MATCH_MS) return { phase: "matching", t: Math.max(0, elapsed) / MATCH_MS };
  if (elapsed < MATCH_MS + ARRIVE_MS) return { phase: "arriving", t: (elapsed - MATCH_MS) / ARRIVE_MS };
  if (elapsed < MATCH_MS + ARRIVE_MS + RIDE_MS) return { phase: "riding", t: (elapsed - MATCH_MS - ARRIVE_MS) / RIDE_MS };
  return { phase: "arrived", t: 1 };
}

/** Whole minutes left of a stretch that takes `total` minutes, never under one while it lasts. */
export function minutesLeft(t: number, total: number): number {
  return Math.max(1, Math.ceil((1 - t) * total));
}
