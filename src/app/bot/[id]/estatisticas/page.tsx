import type { Metadata } from "next";
import BotStats from "@/views/BotStats";

export const metadata: Metadata = {
  title: "Estatísticas do bot - Union Lab",
  robots: { index: false, follow: false },
};

export default async function BotStatsRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BotStats id={id} />;
}
