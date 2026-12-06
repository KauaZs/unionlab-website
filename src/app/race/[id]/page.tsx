import { Metadata } from "next";
import RaceClient from "./RaceClient";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:80").replace(/\/$/, "");
  try {
    const res = await fetch(`${apiUrl}/api/public/races/${id}`);
    if (!res.ok) throw new Error();
    const race = await res.json();

    return {
      title: `Corrida - Union Lab`,
      description: `${race.playerA.username} vs ${race.playerB.username}, valendo ${race.bet * 2} Unicoins!`,
      openGraph: {
        title: `Corrida - Union Lab`,
        description: `${race.playerA.username} vs ${race.playerB.username}, valendo ${race.bet * 2} Unicoins!`,
      },
    };
  } catch (e) {
    return {
      title: "Corrida - Union Lab",
      description: "Corridas entre membros da comunidade valendo Unicoins.",
    };
  }
}

export default async function RaceRoute({ params }: PageProps) {
  return <RaceClient params={params} />;
}
