import { memo, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

const BULB_COLORS = ["#ff3b3b", "#ffd23f", "#3ddc84", "#4cc9f0", "#ff7eb6"];

/** Deterministic so server and client render the same flakes. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const rand = seeded(2512);
const FLAKES = Array.from({ length: 70 }, () => ({
  left: rand() * 100,
  size: 2 + rand() * 5,
  duration: 9 + rand() * 14,
  delay: -rand() * 20,
  drift: (rand() - 0.5) * 140,
  opacity: 0.35 + rand() * 0.6,
}));

/** Phones get only the first few flakes: every one is an animated layer for the GPU. */
const PHONE_FLAKES = 16;

const STARS = Array.from({ length: 60 }, () => ({ left: rand() * 100, top: rand() * 55, size: 1 + rand() * 1.8, opacity: 0.25 + rand() * 0.6 }));

/** String of Christmas lights hanging across the top. */
export const ChristmasLights = memo(function ChristmasLights({ count = 22, className }: { count?: number; className?: string }) {
  return (
    <div className={className} aria-hidden>
      <svg viewBox="0 0 1000 70" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-[60px] w-full">
        <path d="M0,8 Q83,60 166.7,8 Q250,60 333.3,8 Q416,60 500,8 Q583,60 666.7,8 Q750,60 833.3,8 Q916,60 1000,8" fill="none" stroke="#151515" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="absolute inset-x-0 top-0 flex justify-between px-[1%]">
        {Array.from({ length: count }, (_, i) => {
          const t = (i + 0.5) / count;
          // Follow the wire's sag: 6 dips across the width.
          const y = 5 + Math.pow(Math.sin(t * Math.PI * 6), 2) * 22;
          const color = BULB_COLORS[i % BULB_COLORS.length];
          return (
            <span key={i} className="relative flex flex-col items-center" style={{ marginTop: y }}>
              <span className="h-2 w-2.5 rounded-sm bg-zinc-700" />
              <span
                className="xmas-bulb block h-5 w-3.5 rounded-full"
                style={{ background: color, boxShadow: `0 0 14px 4px ${color}88`, animationDelay: `${(i % 5) * 0.32}s` } as CSSProperties}
              />
            </span>
          );
        })}
      </div>
    </div>
  );
});

/**
 * Night sky, falling snow and snowy hills behind the Christmas pages.
 * `calm` stops the snow on phones, so typing a letter stays smooth on weak ones.
 */
function ChristmasScene({ calm = false }: { calm?: boolean }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, #050e1f 0%, #0b2142 55%, #12355a 100%)" }} />
      <div className="absolute inset-0" style={{ background: "radial-gradient(60% 50% at 50% 45%, rgba(255,190,110,0.16), transparent 70%)" }} />
      {STARS.map((s, i) => (
        <span key={i} className="absolute rounded-full bg-white" style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, opacity: s.opacity }} />
      ))}
      <svg className="absolute inset-x-0 bottom-0 h-[22vh] w-full" viewBox="0 0 1600 220" preserveAspectRatio="none">
        <path d="M0,120 C400,40 700,170 1040,100 C1280,50 1450,110 1600,80 L1600,220 L0,220 Z" fill="#cfdff0" />
        <path d="M0,180 C480,110 960,210 1600,150 L1600,220 L0,220 Z" fill="#eef5fc" />
      </svg>
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className={cn("xmas-flake", (calm || i >= PHONE_FLAKES) && "max-lg:hidden")}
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
}

export default memo(ChristmasScene);
