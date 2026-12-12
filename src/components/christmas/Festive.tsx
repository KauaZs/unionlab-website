"use client";

import { memo, useSyncExternalStore, type CSSProperties } from "react";
import { Snowflake } from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * Christmas mood for the whole site, from December 1st to January 6th.
 * An inline script in the layout (FESTIVE_SCRIPT) sets <html data-festive="on|off"> before the first paint,
 * so turning it off never flashes decorations; elements marked `festive-only` show only while it's "on".
 */

const STORAGE_KEY = "festive";

/** Runs in <head> before the page paints. Keep it small and dependency-free. */
export const FESTIVE_SCRIPT = `(function(){try{var d=new Date(),m=d.getMonth(),s=m===11||(m===0&&d.getDate()<=6);var h=document.documentElement;if(s){h.setAttribute("data-festive",localStorage.getItem("${STORAGE_KEY}")==="off"?"off":"on")}}catch(e){}})()`;

function readFestive(): "on" | "off" | null {
  const value = document.documentElement.getAttribute("data-festive");
  return value === "on" || value === "off" ? value : null;
}

function watchFestive(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-festive"] });
  return () => observer.disconnect();
}

/** Button that turns the decorations on and off; hidden outside the season. */
export function FestiveToggle({ className, withLabel = false }: { className?: string; withLabel?: boolean }) {
  // Every toggle on the page (header, mobile menu) follows the same attribute.
  const state = useSyncExternalStore(watchFestive, readFestive, () => null);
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
  const label = on ? "Desativar clima natalino" : "Ativar clima natalino";

  return (
    <button type="button" onClick={toggle} aria-pressed={on} aria-label={label} title={label} className={className}>
      <Snowflake className={cn("h-4 w-4 shrink-0", on ? "text-sky-300" : "text-slate-500")} />
      {withLabel && <span>{label}</span>}
    </button>
  );
}

/** Santa hat that sits on the logo. */
export function SantaHat({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 52" className={cn("festive-only pointer-events-none", className)} aria-hidden>
      <path d="M8 38 C12 18 26 4 44 6 C52 7 58 14 60 24 L52 22 C48 16 42 16 38 20 C34 26 34 32 34 38 Z" fill="#c1121f" />
      <path d="M44 6 C52 7 58 14 60 24 L54 23 C51 16 47 12 44 6 Z" fill="#8d0b16" />
      <rect x="4" y="34" width="36" height="12" rx="6" fill="#f8fafc" />
      <circle cx="58" cy="26" r="6" fill="#f8fafc" />
    </svg>
  );
}

const BULBS = ["#ff3b3b", "#ffd23f", "#3ddc84", "#4cc9f0", "#ff7eb6"];

/** Thin string of lights hanging under the header. */
export const HeaderLights = memo(function HeaderLights() {
  const count = 24;
  return (
    <div className="festive-only pointer-events-none absolute inset-x-0 top-full h-6 overflow-hidden" aria-hidden>
      <svg viewBox="0 0 1200 24" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d="M0 2 Q100 16 200 2 T400 2 T600 2 T800 2 T1000 2 T1200 2" fill="none" stroke="#1f2937" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="absolute inset-x-0 top-0 flex justify-around">
        {Array.from({ length: count }, (_, i) => {
          const t = (i + 0.5) / count;
          const color = BULBS[i % BULBS.length];
          return (
            <span
              key={i}
              className={cn("xmas-bulb block h-2.5 w-2 rounded-full", i % 2 === 1 && "max-sm:hidden")}
              style={{ marginTop: 2 + Math.pow(Math.sin(t * Math.PI * 6), 2) * 9, background: color, boxShadow: `0 0 8px 2px ${color}77`, animationDelay: `${(i % 5) * 0.3}s` }}
            />
          );
        })}
      </div>
    </div>
  );
});

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
const rand = seeded(1225);
const FLAKES = Array.from({ length: 26 }, () => ({
  left: rand() * 100,
  size: 2 + rand() * 4,
  duration: 12 + rand() * 14,
  delay: -rand() * 24,
  drift: (rand() - 0.5) * 120,
  opacity: 0.25 + rand() * 0.45,
}));
/** Phones get fewer flakes: each one is an animated layer. */
const PHONE_FLAKES = 10;

/** Light snowfall over the page, behind the header and never in the way of clicks. */
export const Snowfall = memo(function Snowfall() {
  return (
    <div className="festive-only festive-snow pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden>
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className={cn("xmas-flake", i >= PHONE_FLAKES && "max-lg:hidden")}
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              "--drift": `${f.drift}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
});

/** Snow piled on top of a card. */
export function SnowCap({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 20" preserveAspectRatio="none" className={cn("festive-only pointer-events-none absolute inset-x-3 -top-2.5 h-5 w-[calc(100%-1.5rem)]", className)} aria-hidden>
      <path d="M0 14 C20 4 40 6 60 10 C90 2 120 4 150 9 C180 3 210 5 240 10 C270 2 300 4 330 9 C360 3 385 6 400 12 L400 20 L0 20 Z" fill="#f1f5f9" />
    </svg>
  );
}

/** Red, green and gold glows that replace the usual aurora. */
export function FestiveGlow() {
  return (
    <div className="festive-only absolute inset-0" aria-hidden>
      <div className="absolute left-[-6%] top-[-14rem] h-[34rem] w-[44rem] rounded-full bg-[radial-gradient(closest-side,rgba(193,18,31,0.22),transparent)] blur-2xl" />
      <div className="absolute right-[-6%] top-[-12rem] h-[32rem] w-[42rem] rounded-full bg-[radial-gradient(closest-side,rgba(29,107,58,0.24),transparent)] blur-2xl" />
      <div className="absolute left-1/2 top-[-20rem] h-[36rem] w-[50rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(233,185,73,0.10),transparent)] blur-2xl" />
    </div>
  );
}
