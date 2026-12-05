export type ChristmasPhase = "soon" | "writing" | "delivered" | "closed";

export interface ChristmasPerson {
  id: string;
  username: string;
  avatar: string | null;
}

export interface ChristmasState {
  year: number;
  phase: ChristmasPhase;
  /** Delivery moment (midnight of the 25th, Brasília), ISO. */
  deliverAt: string;
  limits: { min: number; max: number };
  participants: number;
  letter: { id: string; message: string; updatedAt: string; delivered: boolean; receiver: ChristmasPerson | null } | null;
  received: { id: string; message: string; sender: ChristmasPerson | null } | null;
  /** Nitro giveaway among everyone who wrote a letter; the winner shows up after the draw on the 25th. */
  draw?: {
    prize: string;
    hour: number;
    winner: ChristmasPerson | null;
    /** Being in the Discord server is required to win; null when logged out or unknown. */
    inServer?: boolean | null;
  };
}

export interface ChristmasLetterData {
  id: string;
  year: number;
  message: string;
  viewer: "sender" | "receiver";
  delivered: boolean;
  sender: ChristmasPerson | null;
  receiver: ChristmasPerson | null;
}

/** Rough client-side season check for the home banner; the API is the source of truth. */
export function christmasSeason(now = new Date()) {
  if (now.getMonth() !== 11) return null;
  return now.getDate() < 25 ? ("writing" as const) : ("delivered" as const);
}

export function avatarOf(person: ChristmasPerson | null | undefined, size = 128) {
  if (!person?.avatar) return "https://cdn.discordapp.com/embed/avatars/0.png";
  return `https://cdn.discordapp.com/avatars/${person.id}/${person.avatar}.png?size=${size}`;
}

/** Reads `{ error }` from a failed API response. */
export async function apiError(res: Response, fallback: string) {
  try {
    const body = await res.json();
    return typeof body?.error === "string" ? body.error : fallback;
  } catch {
    return fallback;
  }
}
