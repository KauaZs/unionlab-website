import { fetchJson, getServerApiUrl } from "@/lib/api";
import { badgeSvg } from "@/lib/badge";
import type { Bot } from "@/lib/types";

// Counts change all the time, but a badge a few minutes old is fine.
export const revalidate = 600;

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const bot = await fetchJson<Bot>(`${getServerApiUrl()}/api/public/bots/${encodeURIComponent(id)}`, { next: { revalidate } }).catch(() => null);
  const svg = badgeSvg({ votes: bot ? bot.votes : null, position: bot?.position ?? null });
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=600, s-maxage=600",
    },
  });
}
