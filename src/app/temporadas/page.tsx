import { Metadata } from "next";
import Seasons from "@/views/Seasons";

export const metadata: Metadata = {
  title: "Temporadas - Union Lab",
  description: "O mural com os campeões de cada temporada de votos da Union Lab e o ranking da temporada atual.",
};

export default async function SeasonsRoute({ searchParams }: { searchParams: Promise<{ t?: string | string[] }> }) {
  const { t } = await searchParams;
  const id = Number(t);
  return <Seasons initialSeason={Number.isInteger(id) && id > 0 ? id : null} />;
}
