import type { Metadata } from "next";
import data from "@/data/agradecimentos-2026.json";
import type { ThanksPerson } from "@/lib/thanks";
import ThanksWall from "@/views/ThanksWall";

const people = data as ThanksPerson[];
const description = `As ${people.length} pessoas que fizeram a Union Lab em 2026, cada uma com a sua resenha.`;

export const metadata: Metadata = {
  title: "Obrigado, 2026 - Union Lab",
  description,
  alternates: { canonical: "/agradecimentos" },
};

export default async function ThanksRoute({ searchParams }: { searchParams: Promise<{ u?: string | string[] }> }) {
  const { u } = await searchParams;
  return <ThanksWall people={people} initialId={typeof u === "string" && people.some((p) => p.id === u) ? u : null} />;
}
