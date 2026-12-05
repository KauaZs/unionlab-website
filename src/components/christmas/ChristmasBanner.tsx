import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { christmasSeason } from "@/lib/christmas";

/** Home call-to-action for the Christmas letters, during December. */
export default function ChristmasBanner() {
  const season = christmasSeason();
  if (!season) return null;
  const writing = season === "writing";
  return (
    <Link
      href="/natal"
      className="group relative flex items-center gap-4 overflow-hidden rounded-2xl p-5 ring-1 ring-white/10 transition-transform hover:-translate-y-0.5"
      style={{
        background:
          "radial-gradient(70% 140% at 0% 0%, rgba(193,18,31,0.55) 0%, transparent 60%), radial-gradient(70% 140% at 100% 100%, rgba(29,107,58,0.6) 0%, transparent 60%), #0b1d36",
      }}
    >
      {/* airmail stripe along the top */}
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-1.5"
        style={{ background: "repeating-linear-gradient(135deg, #c1121f 0 12px, #fff 12px 18px, #1d6b3a 18px 30px, #fff 30px 36px)" }}
      />
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-2xl ring-1 ring-white/20">💌</span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-black text-white">{writing ? "Cartas de Natal: escreva a sua!" : "Suas cartas de Natal chegaram! 🎄"}</span>
        <span className="block text-sm font-medium text-white/75">
          {writing
            ? "Mande uma carta pra alguém da comunidade e receba outra na DM no dia 25. 🎅"
            : "Abra a carta que escreveram pra você no Correio do Papai Noel."}
        </span>
      </span>
      <span className="hidden items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-extrabold text-black sm:flex">
        {writing ? "Escrever" : "Abrir"}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
