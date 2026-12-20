import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { LucideIcon } from "lucide-react";
import { ImageResponse } from "next/og";
import { emblemOf } from "@/lib/seasons";

/** Shared look of the link previews (Discord, WhatsApp, X...). Server only. */

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = "image/png";

const BG = "#07070c";
const TEXT = "#f8fafc";
const MUTED = "#94a3b8";

const file = (name: string) => readFile(join(process.cwd(), name));
let assets: Promise<{ medium: Buffer; bold: Buffer; logo: string }> | null = null;
const loadAssets = () =>
  (assets ??= Promise.all([file("assets/og/Outfit_500Medium.ttf"), file("assets/og/Outfit_800ExtraBold.ttf"), file("public/unionlab.png")]).then(([medium, bold, logo]) => ({
    medium,
    bold,
    logo: `data:image/png;base64,${logo.toString("base64")}`,
  })));

/** The season's shield as an image, drawn like SeasonMedal (without the number). */
export function medalSrc(emblem: string) {
  const { icon, color } = emblemOf(emblem);
  // lucide icons are forwardRef components holding their SVG shapes.
  const nodes: [string, Record<string, string>][] = (icon as LucideIcon & { render: (p: object, r: null) => { props: { iconNode: [string, Record<string, string>][] } } }).render({}, null).props.iconNode;
  const shapes = nodes.map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).filter(([k]) => k !== "key").map(([k, v]) => `${k}="${v}"`).join(" ")}/>`).join("");
  const shield = "M50 3 L93 18 V56 C93 82 74 99 50 109 C26 99 7 82 7 56 V18 Z";
  const inner = "M50 11 L86 23.5 V56 C86 77.5 70 92 50 101 C30 92 14 77.5 14 56 V23.5 Z";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 116"><defs><linearGradient id="g" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity="0.45"/></linearGradient></defs><path d="${shield}" fill="#0a0a0f"/><path d="${shield}" fill="url(#g)"/><path d="${inner}" fill="#0b0b12" fill-opacity="0.82"/><svg x="27" y="30" width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${shapes}</svg></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/** Soft light in the corner; drawn as SVG because the renderer clips CSS radial gradients. */
function glowSrc(color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="g"><stop offset="0" stop-color="${color}" stop-opacity="0.38"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g)"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export const discordAvatar = (id: string | null, hash: string | null) =>
  id && hash ? `https://cdn.discordapp.com/avatars/${id}/${hash}.png?size=256` : "https://cdn.discordapp.com/embed/avatars/0.png";

/** Plain text from Markdown, cut on a word. */
export function plain(text: string | null | undefined, max: number) {
  const clean = (text ?? "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^\s*(?:[-+*]|\d+\.)\s+/gm, "")
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)]\([^)]*\)/g, "$1")
    .replace(/<a?:\w+:\d+>/g, " ")
    .replace(/[#>*_`~|]/g, "")
    // Each line of Markdown becomes a sentence.
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => (/[.!?:;,…]$/.test(line) ? line : `${line}.`))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, clean.lastIndexOf(" ", max - 1) > max * 0.6 ? clean.lastIndexOf(" ", max - 1) : max - 1)}…`;
}

export function Stat({ value, label, color = TEXT }: { value: string; label: string; color?: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <span style={{ fontSize: 46, fontWeight: 800, color, lineHeight: 1 }}>{value}</span>
      <span style={{ fontSize: 22, color: MUTED, marginTop: 8 }}>{label}</span>
    </div>
  );
}

/** Frame with the brand on top, a glow in the accent color and the address at the bottom. */
export async function ogImage(children: React.ReactNode, { accent = "#6366f1", footer = "unionlab.app" }: { accent?: string; footer?: string } = {}) {
  const { medium, bold, logo } = await loadAssets();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: BG, color: TEXT, fontFamily: "Outfit", padding: "52px 64px", position: "relative" }}>
        <img src={glowSrc(accent)} width={900} height={900} style={{ position: "absolute", top: -380, right: -300 }} alt="" />
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <img src={logo} width={52} height={52} style={{ borderRadius: 14 }} alt="" />
          <span style={{ fontSize: 30, fontWeight: 800, letterSpacing: -0.5 }}>unionlab</span>
        </div>
        <div style={{ display: "flex", flex: 1, alignItems: "center" }}>{children}</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 24, color: MUTED }}>
          <span>{footer}</span>
          <div style={{ display: "flex", height: 6, width: 140, borderRadius: 9999, background: accent }} />
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Outfit", data: medium, weight: 500, style: "normal" },
        { name: "Outfit", data: bold, weight: 800, style: "normal" },
      ],
    }
  );
}

export const OG_COLORS = { TEXT, MUTED };
