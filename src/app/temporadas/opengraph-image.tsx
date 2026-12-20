import { fetchJson, getServerApiUrl } from "@/lib/api";
import { OG_COLORS, OG_SIZE, OG_TYPE, discordAvatar, medalSrc, ogImage, plain } from "@/lib/og";
import { emblemOf, seasonTitle, votesText, type Season } from "@/lib/seasons";

export const alt = "Mural das temporadas da Union Lab";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const revalidate = 600;

const PLACES = ["#fbbf24", "#cbd5e1", "#d08a4e"];

export default async function Image() {
  const data = await fetchJson<{ current: Season }>(`${getServerApiUrl()}/api/public/seasons`, { next: { revalidate } }).catch(() => null);
  if (!data) return ogImage(<span style={{ fontSize: 64, fontWeight: 800 }}>Mural das temporadas</span>);
  const season = data.current;
  const { color } = emblemOf(season.emblem);
  const top = season.results?.bots.slice(0, 3) ?? [];

  return ogImage(
    <div style={{ display: "flex", alignItems: "center", gap: 60, width: "100%" }}>
      <img src={medalSrc(season.emblem)} width={250} height={290} alt="" />
      <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
        <span style={{ fontSize: 26, fontWeight: 800, color }}>MURAL DAS TEMPORADAS</span>
        <span style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2, marginTop: 10 }}>{plain(seasonTitle(season), 34)}</span>
        {season.tagline && <span style={{ fontSize: 28, color: OG_COLORS.MUTED, marginTop: 12 }}>{plain(season.tagline, 80)}</span>}
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 30 }}>
          {top.length === 0 && <span style={{ fontSize: 30, color: OG_COLORS.MUTED }}>Os votos começaram do zero. A liderança está livre!</span>}
          {top.map((bot, i) => (
            <div key={bot.id ?? i} style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <span style={{ width: 40, fontSize: 32, fontWeight: 800, color: PLACES[i] }}>{i + 1}º</span>
              <img src={discordAvatar(bot.id, bot.avatar)} width={52} height={52} style={{ borderRadius: 14 }} alt="" />
              <span style={{ fontSize: 32, fontWeight: 800 }}>{plain(bot.username, 24)}</span>
              <span style={{ fontSize: 26, color: OG_COLORS.MUTED }}>{votesText(bot.votes)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>,
    { accent: color, footer: "unionlab.app/temporadas" }
  );
}
