import type { Metadata } from "next";
import Wrapped from "@/views/Wrapped";

export const metadata: Metadata = {
  title: "Retrospectiva - Union Lab",
  description: "Relembre o seu ano na Union Lab: votos, unicoins, streaks e muito mais.",
  robots: { index: false },
};

export default function RetrospectivaPage() {
  return <Wrapped />;
}
