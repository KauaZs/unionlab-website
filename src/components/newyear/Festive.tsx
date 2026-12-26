"use client";

import { memo, useSyncExternalStore, type CSSProperties } from "react";
import { PartyPopper } from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * New Year mood for the whole site, from December 26th to January 6th (Brasília time, same dates as lib/newYear.ts).
 * An inline script in the layout (FESTIVE_SCRIPT) sets <html data-festive="on|off"> before the first paint,
 * so turning it off never flashes decorations; elements marked `festive-only` show only while it's "on".
 * The attribute exists only during the season: `season-only` elements show whether the decorations are on or off.
 */

const STORAGE_KEY = "festive";

/** Runs in <head> before the page paints. Keep it small and dependency-free. */
export const FESTIVE_SCRIPT = `(function(){try{var d=new Date(Date.now()-108e5),m=d.getUTCMonth(),n=d.getUTCDate();if((m===11&&n>=26)||(m===0&&n<=6)){var v="on";try{if(localStorage.getItem("${STORAGE_KEY}")==="off")v="off"}catch(e){}document.documentElement.setAttribute("data-festive",v)}}catch(e){}})()`;

function readFestive(): "on" | "off" | null {
  const value = document.documentElement.getAttribute("data-festive");
  return value === "on" || value === "off" ? value : null;
}

function watchFestive(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-festive"] });
  return () => observer.disconnect();
}

/** Whether the decorations are on; null outside the season and on the server. */
export const useFestive = () => useSyncExternalStore(watchFestive, readFestive, () => null);

/** Button that turns the decorations on and off; hidden outside the season. */
export function FestiveToggle({ className, withLabel = false }: { className?: string; withLabel?: boolean }) {
  // Every toggle on the page (header, mobile menu) follows the same attribute.
  const state = useFestive();
  if (!state) return null;

  const on = state === "on";
  const toggle = () => {
    const next = on ? "off" : "on";
    document.documentElement.setAttribute("data-festive", next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private mode: it lasts until the page reloads.
    }
  };
  const label = on ? "Desativar clima de ano novo" : "Ativar clima de ano novo";

  return (
    <button type="button" onClick={toggle} aria-pressed={on} aria-label={label} title={label} className={className}>
      <PartyPopper className={cn("h-4 w-4 shrink-0", on ? "text-[#f0c75e]" : "text-slate-500")} />
      {withLabel && <span>{label}</span>}
    </button>
  );
}

/** Party hat that sits on the logo. */
export function PartyHat({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 56" className={cn("festive-only pointer-events-none", className)} aria-hidden>
      <path d="M24 9 L42 47 Q24 55 6 47 Z" fill="#4338ca" />
      <path d="M18.8 20 L31 24 L33.8 30 L15.2 27.6 Z M11.6 35.2 L37.6 38 L40.4 43.6 L8.6 41.6 Z" fill="#f0c75e" />
      <circle cx="24" cy="8" r="6" fill="#f0c75e" />
      <circle cx="22" cy="6" r="2" fill="#fff3cf" />
    </svg>
  );
}

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
const rand = seeded(2027);
const GOLDS = ["#f0c75e", "#fff3cf", "#c9982f"];
const CONFETTI = Array.from({ length: 18 }, (_, i) => ({
  left: rand() * 100,
  width: 3 + rand() * 3,
  height: 6 + rand() * 5,
  duration: 16 + rand() * 14,
  delay: -rand() * 30,
  drift: (rand() - 0.5) * 160,
  opacity: 0.3 + rand() * 0.35,
  color: GOLDS[i % GOLDS.length],
}));
/** Phones get fewer pieces: each one is an animated layer. */
const PHONE_CONFETTI = 7;

/** A little gold confetti drifting down, never in the way of clicks. */
export const GoldConfetti = memo(function GoldConfetti() {
  return (
    <div className="festive-only pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden>
      {CONFETTI.map((c, i) => (
        <span
          key={i}
          className={cn("ny-confetti", i >= PHONE_CONFETTI && "max-lg:hidden")}
          style={
            {
              left: `${c.left}%`,
              width: c.width,
              height: c.height,
              background: c.color,
              opacity: c.opacity,
              animationDuration: `${c.duration}s`,
              animationDelay: `${c.delay}s`,
              "--drift": `${c.drift}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
});

/** Gold and midnight-blue glows that replace the usual aurora. */
export function FestiveGlow() {
  return (
    <div className="festive-only absolute inset-0" aria-hidden>
      <div className="absolute left-1/2 top-[-24rem] h-[42rem] w-[64rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(240,199,94,0.15),transparent)] blur-2xl" />
      <div className="absolute left-[-8%] top-[-12rem] h-[34rem] w-[44rem] rounded-full bg-[radial-gradient(closest-side,rgba(67,56,202,0.26),transparent)] blur-2xl" />
      <div className="absolute right-[-8%] top-[-12rem] h-[34rem] w-[44rem] rounded-full bg-[radial-gradient(closest-side,rgba(67,56,202,0.22),transparent)] blur-2xl" />
    </div>
  );
}
