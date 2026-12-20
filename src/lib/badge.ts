/**
 * Vote badge for owners to show on GitHub, sites and the bot's /help.
 * Plain SVG text (no web fonts, no outside images): GitHub proxies the file and blocks anything it loads.
 */

// Average Verdana widths at 11px, the same trick shields.io uses to size the boxes.
const WIDE = /[MWmw@%]/;
const NARROW = /[ilj.,:;'!|Iíì]/;
function textWidth(text: string, size = 11) {
  let w = 0;
  for (const ch of text) w += WIDE.test(ch) ? 10 : NARROW.test(ch) ? 3.6 : /[A-ZÁÉÓ0-9]/.test(ch) ? 7.6 : ch === " " ? 3.9 : 6.6;
  return (w * size) / 11;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

// Flame, from lucide (ISC), scaled into a 12px box.
const FLAME =
  '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>';

export interface BadgeData {
  votes: number | null;
  position: number | null;
}

const DARK = "#0f172a";
const PODIUM: Record<number, string> = { 1: "#f59e0b", 2: "#94a3b8", 3: "#c2410c" };

/** "Union Lab | 🔥 312 votos | 2º lugar" in the site's colors. */
export function badgeSvg({ votes, position }: BadgeData) {
  const h = 22;
  const label = "Union Lab";
  const value = votes === null ? "bot não encontrado" : `${votes.toLocaleString("pt-BR")} ${votes === 1 ? "voto" : "votos"}`;
  const place = position ? `${position}º lugar` : null;

  const lw = Math.round(textWidth(label) + 16);
  const vw = Math.round(textWidth(value) + (votes === null ? 16 : 30));
  const pw = place ? Math.round(textWidth(place) + 16) : 0;
  const w = lw + vw + pw;
  const placeColor = (position && PODIUM[position]) || "#6366f1";
  // Light text gets a soft shadow; dark text (on the silver medal) doesn't.
  const text = (x: number, s: string, fill = "#fff") =>
    `${fill === DARK ? "" : `<text x="${x}" y="15" fill="#000" fill-opacity=".3">${esc(s)}</text>`}<text x="${x}" y="14" fill="${fill}">${esc(s)}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" role="img" aria-label="${esc(`${label}: ${value}${place ? `, ${place}` : ""}`)}">
<title>${esc(`${label}: ${value}${place ? ` · ${place} na temporada` : ""}`)}</title>
<clipPath id="r"><rect width="${w}" height="${h}" rx="5"/></clipPath>
<g clip-path="url(#r)">
<rect width="${lw}" height="${h}" fill="#18181b"/>
<rect x="${lw}" width="${vw}" height="${h}" fill="#27272a"/>
${place ? `<rect x="${lw + vw}" width="${pw}" height="${h}" fill="${placeColor}"/>` : ""}
</g>
<g font-family="Verdana,DejaVu Sans,sans-serif" font-size="11" font-weight="bold">
${text(8, label)}
${votes === null ? text(lw + 8, value, "#a1a1aa") : `<g transform="translate(${lw + 8} 5) scale(.5)" fill="#f97316" stroke="#f97316" stroke-width="2" stroke-linejoin="round">${FLAME}</g>${text(lw + 22, value)}`}
${place ? text(lw + vw + 8, place, position === 2 ? DARK : "#fff") : ""}
</g>
</svg>`;
}
