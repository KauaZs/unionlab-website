/** People of the thank-you wall. The data is a snapshot of 2026, written once: src/data/agradecimentos-2026.json. */
export type ThanksGroup = "equipe" | "criacao" | "ajuda" | "conversa" | "apoio" | "passagem";

export interface ThanksPerson {
  id: string;
  name: string;
  user: string | null;
  avatar: string | null;
  /** Short title, e.g. "Plantão do BDFD". */
  title: string;
  /** The review, one paragraph per line. */
  text: string;
  group: ThanksGroup;
  /** Tile size on the wall. */
  size: 1 | 2 | 3;
  /** Still in the server when the wall was made. */
  here: boolean;
  /** Date of joining (YYYY-MM-DD), when Discord still knows it. */
  joined: string | null;
  roles: string[];
  stats: { messages: number; days: number; votes: number; reps: number };
  /** Messages per month, January first. */
  months: number[];
  /** Ids of who this person talked to the most, when they are on the wall too. */
  friends: string[];
}

/** The wall in short, for the home banner. */
export interface ThanksPreview {
  count: number;
  faces: Pick<ThanksPerson, "id" | "avatar">[];
}

export const GROUPS: { id: ThanksGroup; label: string }[] = [
  { id: "equipe", label: "Equipe" },
  { id: "criacao", label: "Criou bots e projetos" },
  { id: "ajuda", label: "Códigos e dúvidas" },
  { id: "conversa", label: "Conversa" },
  { id: "apoio", label: "Votos e apoio" },
  { id: "passagem", label: "Passou por aqui" },
];

export function thanksAvatar(p: Pick<ThanksPerson, "id" | "avatar">, size: 128 | 256 = 128) {
  if (p.avatar) return `https://cdn.discordapp.com/avatars/${p.id}/${p.avatar}.webp?size=${size}`;
  return defaultAvatar(p.id);
}

/** Discord's own default avatar; also used when someone changed their picture after the snapshot. */
export const defaultAvatar = (id: string) => `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(id) >> BigInt(22)) % BigInt(6))}.png`;

export const normalize = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
