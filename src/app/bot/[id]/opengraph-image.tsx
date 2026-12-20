import { fetchJson, getServerApiUrl } from "@/lib/api";
import { OG_COLORS, OG_SIZE, OG_TYPE, Stat, discordAvatar, medalSrc, ogImage, plain } from "@/lib/og";
import { emblemOf, type Season } from "@/lib/seasons";
import type { Bot } from "@/lib/types";

export const alt = "Bot no Union Lab";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
// Votes change all the time: rebuilt at most every 10 minutes.
export const revalidate = 600;

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const api = getServerApiUrl();
  const opts = { next: { revalidate } };
  const [bot, bots, seasons] = await Promise.all([
    fetchJson<Bot>(`${api}/api/public/bots/${id}`, opts).catch(() => null),
    fetchJson<Bot[]>(`${api}/api/public/bots`, opts).catch(() => []),
    fetchJson<{ current: Season }>(`${api}/api/public/seasons`, opts).catch(() => null),
  ]);
  const season = seasons?.current;
  const accent = season ? emblemOf(season.emblem).color : undefined;
  if (!bot) return ogImage(<span style={{ fontSize: 64, fontWeight: 800 }}>Bots da comunidade</span>, { accent });

  const ranked = bots.filter((b) => b.votes > 0).sort((a, b) => b.votes - a.votes);
  const place = ranked.findIndex((b) => b.id === bot.id) + 1;
  const rating = bot.feedbackCount && bot.rating ? bot.rating.toFixed(1).replace(".", ",") : null;

  return ogImage(
    <div style={{ display: "flex", alignItems: "center", gap: 56, width: "100%" }}>
      <img src={discordAvatar(bot.id, bot.avatar)} width={260} height={260} style={{ borderRadius: 56, border: "6px solid #1e1e2a" }} alt="" />
      <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
        <span style={{ fontSize: 76, fontWeight: 800, lineHeight: 1, letterSpacing: -2 }}>{plain(bot.username, 22)}</span>
        <span style={{ fontSize: 28, color: OG_COLORS.MUTED, marginTop: 18, lineHeight: 1.35 }}>{plain(bot.description, 120) || "Bot da comunidade Union Lab."}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 52, marginTop: 40 }}>
          <Stat value={bot.votes.toLocaleString("pt-BR")} label="votos na temporada" />
          {rating && <Stat value={rating} label={`${bot.feedbackCount} avaliações`} color="#fbbf24" />}
          {season && place > 0 && (
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <img src={medalSrc(season.emblem)} width={58} height={67} alt="" />
              <Stat value={`${place}º`} label={`na Temporada ${season.id}`} color={accent} />
            </div>
          )}
        </div>
      </div>
    </div>,
    { accent, footer: "Vote em unionlab.app" }
  );
}
