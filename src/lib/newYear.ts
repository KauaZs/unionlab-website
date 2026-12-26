/** Brasília is UTC-3 all year round. */
const BRASILIA_OFFSET_MS = 3 * 3_600_000;

export interface NewYearState {
  /** The year being welcomed. */
  year: number;
  /** Midnight of January 1st in Brasília, in ms. */
  target: number;
  /** True once the new year has started. */
  arrived: boolean;
}

/** New Year season, in Brasília time: from December 26th to January 6th. Null the rest of the year. */
export function newYearState(now: number): NewYearState | null {
  const local = new Date(now - BRASILIA_OFFSET_MS);
  const month = local.getUTCMonth();
  const day = local.getUTCDate();
  const before = month === 11 && day >= 26;
  const arrived = month === 0 && day <= 6;
  if (!before && !arrived) return null;
  const year = local.getUTCFullYear() + (before ? 1 : 0);
  return { year, target: Date.UTC(year, 0, 1) + BRASILIA_OFFSET_MS, arrived };
}
