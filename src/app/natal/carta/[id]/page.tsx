import type { Metadata } from "next";
import LetterView from "@/views/christmas/LetterView";

export const metadata: Metadata = {
  title: "Carta de Natal - Union Lab",
  description: "Uma carta de Natal da comunidade Union Lab.",
  robots: { index: false },
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function LetterPage({ params }: PageProps) {
  const { id } = await params;
  return <LetterView id={id} />;
}
