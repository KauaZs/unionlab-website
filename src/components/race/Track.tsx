import { cn } from "@/lib/utils";
import { avatarUrl, COLORS, type RacePlayer } from "@/lib/race";

function Car({ color, className }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 44" className={className} aria-hidden>
      <path d="M4 10 h14 v16 h-14 z" fill="#18181b" />
      <path d="M8 26 L14 18 L40 16 L50 10 L64 10 L72 18 L98 22 L116 29 L116 33 L8 33 Z" fill={color} />
      <path d="M40 16 L50 10 L64 10 L72 18 Z" fill="rgba(0,0,0,0.35)" />
      <path d="M20 27 L104 29" stroke="rgba(255,255,255,0.55)" strokeWidth="2.5" />
      <path d="M100 33 h18 v4 h-18 z" fill="#18181b" />
      {[28, 88].map((x) => (
        <g key={x}>
          <circle cx={x} cy="32" r="11" fill="#09090b" stroke="#3f3f46" strokeWidth="2" />
          <circle cx={x} cy="32" r="4" fill="#a1a1aa" />
        </g>
      ))}
    </svg>
  );
}

const CHECKERS = "repeating-conic-gradient(#fafafa 0 25%, #18181b 0 50%) 0 0 / 12px 12px";

interface TrackProps {
  players: [RacePlayer, RacePlayer];
  progress: [number, number];
  moving?: boolean;
  winnerId?: string | null;
}

/** The road, with one lane per player. */
export default function Track({ players, progress, moving = false, winnerId }: TrackProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl border-y-8 border-emerald-950 bg-zinc-800">
      <div className="absolute inset-y-0 left-24 w-1 bg-white/70" aria-hidden />
      <div className="absolute inset-y-0 right-4 w-6" style={{ background: CHECKERS }} aria-hidden />
      <div className={cn("absolute inset-x-0 top-1/2 h-1 -translate-y-1/2", moving && "race-dashes")} style={{ background: "repeating-linear-gradient(90deg, #facc15 0 28px, transparent 28px 56px)" }} aria-hidden />
      {players.map((player, i) => (
        <div key={player.id} className="relative h-[4.5rem] sm:h-24">
          <div
            className="absolute bottom-1.5 w-20 transition-[left] duration-300 ease-out sm:w-24"
            style={{ left: `calc((100% - 6rem) * ${progress[i] / 100})` }}
            role="img"
            aria-label={`${player.username}: ${progress[i]}% da pista`}
          >
            <div className="mb-0.5 flex items-center gap-1.5 whitespace-nowrap">
              <img src={avatarUrl(player)} alt="" className={cn("h-7 w-7 shrink-0 rounded-full border-2 object-cover", winnerId === player.id && "ring-2 ring-amber-400")} style={{ borderColor: COLORS[i] }} />
              <span className="max-w-[3.2rem] truncate rounded bg-black/60 px-1 text-[11px] font-bold text-white sm:max-w-[4rem]">{player.username}</span>
            </div>
            <Car color={COLORS[i]} className={cn("w-full", moving && "race-car")} />
          </div>
        </div>
      ))}
    </div>
  );
}
