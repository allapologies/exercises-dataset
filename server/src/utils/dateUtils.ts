export function toIsoDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(d: Date, days: number): Date {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function startOfToday(): Date {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now;
}

/**
 * Fixed weekday patterns (0=Sun..6=Sat) per days-per-week, chosen so sessions
 * are spread out rather than clustered (e.g. 3/wk -> Mon/Wed/Fri).
 */
const WEEKDAY_PATTERNS: Record<number, number[]> = {
  1: [1],
  2: [1, 4],
  3: [1, 3, 5],
  4: [1, 2, 4, 5],
  5: [1, 2, 3, 4, 5],
  6: [1, 2, 3, 4, 5, 6],
  7: [0, 1, 2, 3, 4, 5, 6],
};

export function weekdayPatternFor(daysPerWeek: number): number[] {
  return WEEKDAY_PATTERNS[daysPerWeek] ?? WEEKDAY_PATTERNS[3];
}
