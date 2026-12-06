/**
 * Rules of the race, with no luck involved: both players get the same gears.
 * The API (src/botlist/race_engine.ts) has the final say; the website (src/lib/raceEngine.ts)
 * runs a copy to draw the game. Keep both in sync.
 */
export const RACE = {
  finish: 100,
  /** Progress for shifting gears right on the mark, or close to it. */
  perfect: 8,
  good: 5,
  /** Distance from the mark (0 to 1 on the gauge) that still counts. */
  perfectWindow: 0.045,
  goodWindow: 0.13,
  /** The engine stalls after a missed shift. */
  stallMs: 700,
  shiftMs: 120,
  countdownMs: 4000,
  /** When time runs out, whoever is ahead wins. */
  maxMs: 60_000,
  /** How late a shift may reach the server, so slow connections aren't at a disadvantage. */
  lateMs: 1000,
  earlyMs: 150,
  pendingMs: 5 * 60_000,
  lobbyMs: 3 * 60_000,
};

/** A player's race so far. Times are milliseconds since the start. */
export interface Lane {
  taps: number;
  gear: number;
  /** When the engine starts (or started) revving in the current gear. */
  from: number;
  progress: number;
  finishedAt: number | null;
}

export type Shift = "perfect" | "good" | "miss";

export const newLane = (): Lane => ({ taps: 0, gear: 0, from: 0, progress: 0, finishedAt: null });

function random(n: number) {
  let t = (n + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** How long the needle takes to climb, and where the mark is. */
export function gearOf(seed: number, gear: number) {
  return {
    ms: 900 + random(seed + gear * 7919) * 500,
    mark: 0.5 + random(seed + gear * 7919 + 1) * 0.35,
  };
}

/** Needle position (0 to 1): it climbs, falls back and climbs again. */
export function needleAt(seed: number, lane: Lane, at: number) {
  const phase = (Math.max(0, at - lane.from) / gearOf(seed, lane.gear).ms) % 2;
  return phase <= 1 ? phase : 2 - phase;
}

/** Shifts gears at the given moment. Null when the player can't shift then. */
export function shift(seed: number, lane: Lane, at: number): { lane: Lane; result: Shift } | null {
  if (lane.finishedAt !== null || at < lane.from || at > RACE.maxMs) return null;
  const distance = Math.abs(needleAt(seed, lane, at) - gearOf(seed, lane.gear).mark);
  const result: Shift = distance <= RACE.perfectWindow ? "perfect" : distance <= RACE.goodWindow ? "good" : "miss";
  const taps = lane.taps + 1;
  if (result === "miss") return { result, lane: { ...lane, taps, from: at + RACE.stallMs } };
  const progress = Math.min(RACE.finish, lane.progress + RACE[result]);
  return {
    result,
    lane: { taps, gear: lane.gear + 1, from: at + RACE.shiftMs, progress, finishedAt: progress >= RACE.finish ? at : null },
  };
}

/** Who won, or null while it isn't decided. */
export function outcome(a: Lane, b: Lane, at: number): "a" | "b" | "draw" | null {
  const smaller = (x: number, y: number) => (x === y ? "draw" : x < y ? "a" : "b");
  if (a.finishedAt !== null && b.finishedAt !== null) return smaller(a.finishedAt, b.finishedAt);
  // A shift made just before the end may still be on its way.
  const first = a.finishedAt ?? b.finishedAt;
  if (first !== null) return at > first + RACE.lateMs + 200 ? (a.finishedAt !== null ? "a" : "b") : null;
  return at > RACE.maxMs + RACE.lateMs + 200 ? smaller(b.progress, a.progress) : null;
}
