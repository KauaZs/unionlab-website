import { Crown, Flame, Leaf, Moon, Rocket, Snowflake, Sprout, Star, Sun, Swords, Waves, Zap, type LucideIcon } from "lucide-react";

export interface SeasonEntry {
  id: string | null;
  username: string;
  /** Discord avatar hash; for projects, the cover image URL. */
  avatar: string | null;
  votes: number | null;
  ownerId?: string | null;
  ownerName?: string | null;
}

export interface SeasonResults {
  totalVotes: number | null;
  voters: number | null;
  bots: SeasonEntry[];
  topVoters: SeasonEntry[];
  projects: SeasonEntry[];
}

export interface SeasonLook {
  name: string;
  tagline: string;
  emblem: string;
}

export interface Season extends SeasonLook {
  id: number;
  startedAt: string;
  endsAt: string | null;
  endedAt: string | null;
  /** From before votes were kept by season: the ranking was typed in by hand. */
  manual: boolean;
  results: SeasonResults | null;
}

export interface SeasonTrophy {
  season: number;
  name: string;
  emblem: string;
  place: number;
}

export interface SeasonsPanel {
  current: Season;
  next: (SeasonLook & { durationDays: number | null }) | null;
  past: Season[];
  canUndo: boolean;
  limits: { name: number; tagline: number; minDays: number; maxDays: number };
}

/** Same keys as the API's EMBLEMS (src/botlist/seasons.ts there). */
export const EMBLEMS: Record<string, { label: string; icon: LucideIcon; color: string }> = {
  sprout: { label: "Broto", icon: Sprout, color: "#4ade80" },
  flame: { label: "Chama", icon: Flame, color: "#f97316" },
  rocket: { label: "Foguete", icon: Rocket, color: "#818cf8" },
  snowflake: { label: "Floco de neve", icon: Snowflake, color: "#7dd3fc" },
  sun: { label: "Sol", icon: Sun, color: "#facc15" },
  moon: { label: "Lua", icon: Moon, color: "#a78bfa" },
  bolt: { label: "Raio", icon: Zap, color: "#fde047" },
  wave: { label: "Onda", icon: Waves, color: "#38bdf8" },
  leaf: { label: "Folha", icon: Leaf, color: "#d97706" },
  star: { label: "Estrela", icon: Star, color: "#fbbf24" },
  crown: { label: "Coroa", icon: Crown, color: "#f59e0b" },
  swords: { label: "Espadas", icon: Swords, color: "#ef4444" },
};

export const emblemOf = (key: string) => EMBLEMS[key] ?? EMBLEMS.star;
export const seasonTitle = (season: { id: number; name: string }) => `Temporada ${season.id}${season.name ? `: ${season.name}` : ""}`;

export const votesText = (votes: number | null) =>
  votes === null ? "votos não registrados" : `${votes.toLocaleString("pt-BR")} ${votes === 1 ? "voto" : "votos"}`;

export const formatDate = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric", timeZone: "America/Sao_Paulo" });

/** "termina em 3 dias", or null when the season has no end date. */
export function timeLeft(endsAt: string | null, now = Date.now()) {
  if (!endsAt) return null;
  const hours = (new Date(endsAt).getTime() - now) / 3_600_000;
  if (hours <= 0) return "terminando agora";
  if (hours < 1) return "termina em menos de 1 hora";
  if (hours < 48) return `termina em ${Math.floor(hours)} ${Math.floor(hours) === 1 ? "hora" : "horas"}`;
  return `termina em ${Math.floor(hours / 24)} dias`;
}
