"use client";

import { newYearState } from "@/lib/newYear";
import { useFestive } from "./Festive";
import Fireworks from "./Fireworks";
import { useNow } from "./useNow";

const SHOW_MS = 15_000;

/** Full-screen fireworks on every page for the first seconds of the new year. Never blocks clicks. */
export default function MidnightShow() {
  const now = useNow();
  const festive = useFestive();
  if (now === null || festive !== "on") return null;
  const state = newYearState(now);
  if (!state?.arrived || now - state.target >= SHOW_MS) return null;

  return (
    <div role="status" className="ny-show pointer-events-none fixed inset-0 z-[90] flex items-center justify-center bg-[#06060a]/85">
      <Fireworks everyMs={380} className="absolute inset-0 h-full w-full" />
      <p className="relative px-6 text-center text-6xl font-extrabold tracking-tight text-white drop-shadow-[0_4px_30px_rgba(0,0,0,0.8)] sm:text-8xl">
        Feliz <span className="text-[#f0c75e]">{state.year}</span>!
      </p>
    </div>
  );
}
