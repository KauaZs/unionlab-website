import type { Metadata } from "next";
import Christmas from "@/views/christmas/Christmas";

export const metadata: Metadata = {
  title: "Cartas de Natal - Union Lab",
  description: "Escreva uma carta de Natal para alguém da comunidade Union Lab e receba outra na sua DM no dia 25 de dezembro.",
  openGraph: {
    title: "Cartas de Natal - Union Lab",
    description: "Escreva uma carta de Natal para alguém da comunidade e receba outra no dia 25. 🎄",
  },
};

export default function NatalPage() {
  return <Christmas />;
}
