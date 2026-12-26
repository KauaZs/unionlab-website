"use client";

import { newYearState } from "@/lib/newYear";
import { useFestive } from "./Festive";
import Fireworks from "./Fireworks";
import { useNow } from "./useNow";

/** Home banner: time left until midnight in Brasília, then the new year greeting. Hidden outside the season. */
export default function NewYearCountdown() {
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
    <section
      aria-label={state ? `Contagem para ${state.year}` : "Contagem para o ano novo"}
      className="season-only relative overflow-hidden rounded-3xl border border-[#f0c75e]/25 bg-[radial-gradient(90%_160%_at_100%_0%,rgba(240,199,94,0.18),transparent_60%),radial-gradient(80%_160%_at_0%_100%,rgba(67,56,202,0.35),transparent_65%)] bg-[#0b0a1c]"
    >
      {state?.arrived && festive === "on" && <Fireworks className="absolute inset-0 h-full w-full" />}
      <div className="relative flex min-h-[176px] flex-col items-center justify-center gap-5 p-6 text-center md:min-h-[136px] md:flex-row md:justify-between md:px-10 md:text-left">
        {state?.arrived ? (
          <div className="md:mx-auto md:text-center">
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
  );
}
