import type { Lane, Shift } from "./raceEngine";

export interface RacePlayer {
  id: string;
  username: string;
  avatar: string | null;
  ready: boolean;
  lane: Lane | null;
}

export interface RaceData {
  id: string;
  playerA: RacePlayer;
  playerB: RacePlayer;
  bet: number;
  status: "pending" | "accepted" | "active" | "completed" | "cancelled" | "expired";
  /** Null in a completed race means a draw. */
  winnerId: string | null;
  endReason: "declined" | "withdrawn" | "left" | "timeout" | "draw" | null;
  rematchId: string | null;
  startsAt: number | null;
  seed: number | null;
  /** When the invite or the lobby closes. */
  deadline: number | null;
  /** The server's clock. */
  now: number;
}

export interface ShiftResponse {
  race: RaceData;
  result: Shift | null;
}

/** Car colors: challenger, challenged. */
export const COLORS = ["#ef4444", "#3b82f6"] as const;

export function avatarUrl(player: RacePlayer) {
  return player.avatar ? `https://cdn.discordapp.com/avatars/${player.id}/${player.avatar}.png` : "https://cdn.discordapp.com/embed/avatars/0.png";
}

/** POST to the race as the logged-in user; throws the API's message. */
export async function raceAction<T = RaceData>(raceId: string, action: string, body?: object): Promise<T> {
  const token = localStorage.getItem("token");
  const res = await fetch(`/api/public/races/${raceId}/${action}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || "Não foi possível falar com o servidor.");
  return data as T;
}
