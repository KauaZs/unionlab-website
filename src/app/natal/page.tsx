import type { Metadata } from "next";
import Christmas from "@/views/christmas/Christmas";

export const metadata: Metadata = {
  title: "Cartas de Natal - Union Lab",
  description: "As cartas de Natal que a comunidade Union Lab trocou entre si.",
  openGraph: {
    title: "Cartas de Natal - Union Lab",
    description: "As cartas de Natal que a comunidade Union Lab trocou entre si.",
  },
};

export default function NatalPage() {
  return <Christmas />;
}
