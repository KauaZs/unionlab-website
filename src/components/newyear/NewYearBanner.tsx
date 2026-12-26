"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ThanksFace from "@/components/ThanksFace";
import { newYearState } from "@/lib/newYear";
import type { ThanksPreview } from "@/lib/thanks";
import { useFestive } from "./Festive";
import Fireworks from "./Fireworks";
import { useNow } from "./useNow";

/** The thank-you wall: a corner of the mosaic fading into the text. */
function ThanksCard({ thanks }: { thanks: ThanksPreview }) {
  return (
    <Link
      href="/agradecimentos"
      className="group relative flex min-h-[200px] items-center overflow-hidden rounded-3xl border border-slate-700/70 bg-[#0b0a14] transition-colors hover:border-slate-500"
    >
      <div
        aria-hidden
        className="absolute inset-y-0 right-0 grid w-[56%] grid-cols-4 content-center gap-1.5 [mask-image:linear-gradient(to_right,transparent,black_50%)] sm:grid-cols-5"
      >
        {thanks.faces.map((p) => (
          <ThanksFace key={p.id} person={p} size={128} className="aspect-square w-full rounded-lg" />
        ))}
      </div>
      <div className="relative max-w-[66%] p-6 sm:max-w-[54%] md:px-8">
        <h2 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">Obrigado, 2026.</h2>
        <p className="mt-1.5 text-sm font-medium text-slate-300">{thanks.count} pessoas fizeram a Union Lab este ano. Cada uma tem a sua resenha.</p>
        <span className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-sm font-extrabold text-black transition-colors group-hover:bg-zinc-200">
          Ver o mural
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

/** Home banner: time left until midnight in Brasília (then the greeting) next to the thank-you wall. Hidden outside the season. */
export default function NewYearBanner({ thanks }: { thanks: ThanksPreview }) {
  const now = useNow();
  const festive = useFestive();
  const state = now === null ? null : newYearState(now);
  // Before hydration the box is drawn empty (CSS hides it off season), so nothing jumps when the clock starts.
  if (now !== null && !state) return null;

  const left = state ? Math.max(0, Math.floor((state.target - now!) / 1000)) : 0;
  const parts = [
    { label: "dias", value: Math.floor(left / 86_400) },
    { label: "horas", value: Math.floor(left / 3600) % 24 },
    { label: "min", value: Math.floor(left / 60) % 60 },
    { label: "seg", value: left % 60 },
  ];

  return (
    <div className="season-only">
      <div className="grid gap-4 lg:grid-cols-2">
        <section
          aria-label={state ? `Contagem para ${state.year}` : "Contagem para o ano novo"}
          className="relative overflow-hidden rounded-3xl border border-[#f0c75e]/25 bg-[radial-gradient(90%_160%_at_100%_0%,rgba(240,199,94,0.18),transparent_60%),radial-gradient(80%_160%_at_0%_100%,rgba(67,56,202,0.35),transparent_65%)] bg-[#0b0a1c]"
        >
          {state?.arrived && festive === "on" && <Fireworks className="absolute inset-0 h-full w-full" />}
          <div className="relative flex min-h-[176px] lg:min-h-[200px] flex-col items-center justify-center gap-5 p-6 text-center md:max-lg:min-h-[136px] md:max-lg:flex-row md:max-lg:justify-between md:max-lg:px-10 md:max-lg:text-left">
            {state?.arrived ? (
              <div className="mx-auto text-center">
                <h2 className="text-4xl font-extrabold tracking-tight text-white md:text-5xl">
                  Feliz <span className="text-[#f0c75e]">{state.year}</span>!
                </h2>
                <p className="mt-2 font-medium text-slate-300">Obrigado por começar mais um ano com a Union Lab.</p>
              </div>
            ) : (
              <>
                <div>
                  <h2 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
                    {state ? <>Falta pouco para <span className="text-[#f0c75e]">{state.year}</span></> : "Falta pouco para o ano novo"}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-slate-400">Meia-noite, no horário de Brasília</p>
                </div>
                <div role="timer" className="flex gap-2.5 sm:gap-3">
                  {parts.map((p) => (
                    <div key={p.label} className="w-16 rounded-2xl border border-white/10 bg-black/35 py-2.5 text-center sm:w-20">
                      <p className="text-3xl font-black tabular-nums leading-none text-white sm:text-4xl">{state ? String(p.value).padStart(2, "0") : "--"}</p>
                      <p className="mt-1.5 text-xs font-semibold text-slate-400">{p.label}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
        <ThanksCard thanks={thanks} />
      </div>
    </div>
  );
}
