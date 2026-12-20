import { fetchJson, getServerApiUrl } from "@/lib/api";
import { OG_COLORS, OG_SIZE, OG_TYPE, Stat, ogImage } from "@/lib/og";

export const alt = "Union Lab: bots, sites, jogos e músicas da comunidade";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const revalidate = 3600;

export default async function Image() {
  const stats = await fetchJson<{ totalBots: number; totalUsers: number; totalVotes: number }>(`${getServerApiUrl()}/api/public/stats`, { next: { revalidate } }).catch(() => null);
  return ogImage(
    <div style={{ display: "flex", flexDirection: "column" }}>
      <span style={{ fontSize: 80, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2.5 }}>Descubra o que a comunidade está criando.</span>
      <span style={{ fontSize: 30, color: OG_COLORS.MUTED, marginTop: 20 }}>Bots, sites, jogos e músicas. Vote nos seus favoritos e ganhe unicoins.</span>
      {stats && (
        <div style={{ display: "flex", gap: 64, marginTop: 40 }}>
          <Stat value={stats.totalBots.toLocaleString("pt-BR")} label="bots" />
          <Stat value={stats.totalUsers.toLocaleString("pt-BR")} label="pessoas" />
          <Stat value={stats.totalVotes.toLocaleString("pt-BR")} label="votos" />
        </div>
      )}
    </div>
  );
}
