import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { wrappedSeason } from "@/lib/wrapped";

/** Home call-to-action for the yearly recap; only shows in December and January. */
export default function WrappedBanner() {
  const { year, open } = wrappedSeason();
  if (!open) return null;
  return (
    <Link
      href="/retrospectiva"
      className="group relative flex items-center gap-4 overflow-hidden rounded-2xl p-5 ring-1 ring-white/10 transition-transform hover:-translate-y-0.5"
      style={{
        background:
          "radial-gradient(80% 140% at 0% 0%, rgba(99,102,241,0.55) 0%, transparent 60%), radial-gradient(70% 140% at 100% 100%, rgba(192,38,211,0.5) 0%, transparent 60%), #0b0820",
      }}
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
        <Sparkles className="h-6 w-6 text-white" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-black text-white">Sua Retrospectiva {year} chegou</span>
        <span className="block text-sm font-medium text-white/75">Votos, unicoins, streaks e seu bot favorito do ano. Só você vê a sua.</span>
      </span>
      <span className="hidden items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-extrabold text-black sm:flex">
        Ver agora
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
