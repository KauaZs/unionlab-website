import Link from "next/link";
import { Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { votesText, type SeasonEntry } from "@/lib/seasons";

export type RankingKind = "bots" | "projects" | "topVoters";

const HREF: Record<RankingKind, (id: string) => string> = {
  bots: (id) => `/bot/${id}`,
  projects: (id) => `/projects/${id}`,
  topVoters: (id) => `/user/${id}`,
};

const PLACES = ["#fbbf24", "#cbd5e1", "#d08a4e"];

export function entryImage(kind: RankingKind, entry: SeasonEntry) {
  if (kind === "projects") return entry.avatar || "/unionlab.png";
  return entry.id && entry.avatar ? `https://cdn.discordapp.com/avatars/${entry.id}/${entry.avatar}.png?size=128` : "https://cdn.discordapp.com/embed/avatars/0.png";
}

/** Links to the entry's page when it has one. */
function Entry({ kind, entry, className, children }: { kind: RankingKind; entry: SeasonEntry; className: string; children: React.ReactNode }) {
  return entry.id ? (
    <Link href={HREF[kind](entry.id)} className={cn(className, "transition-colors hover:bg-white/[0.04]")}>
      {children}
    </Link>
  ) : (
    <div className={className}>{children}</div>
  );
}

/** The leader with a big card, then everyone else with a bar relative to them. */
export default function SeasonRanking({ kind, entries, open, color }: { kind: RankingKind; entries: SeasonEntry[]; open: boolean; color: string }) {
  const [first, ...others] = entries;
  if (!first) {
    return <p className="rounded-2xl border border-dashed border-slate-800 px-5 py-12 text-center text-base text-slate-400">{open ? "Ninguém recebeu votos ainda. A liderança está livre!" : "Nada registrado nessa temporada."}</p>;
  }
  const image = cn("shrink-0 object-cover", kind === "topVoters" ? "rounded-full" : "rounded-xl");

  return (
    <div className="space-y-2">
      <Entry kind={kind} entry={first} className="flex items-center gap-4 rounded-2xl border border-amber-400/30 bg-amber-400/[0.06] p-4 sm:gap-5 sm:p-5">
        <img src={entryImage(kind, first)} alt="" className={cn(image, "h-16 w-16 ring-2 ring-amber-400 sm:h-20 sm:w-20")} />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-sm font-bold text-amber-400">
            <Trophy className="h-4 w-4" />
            {open ? "Na liderança" : kind === "topVoters" ? "Quem mais votou" : "Campeão"}
          </p>
          <p className="truncate text-xl font-extrabold text-white sm:text-2xl">{first.username}</p>
          <p className="text-sm text-slate-400">
            {votesText(first.votes)}
            {first.ownerName && ` · de ${first.ownerName}`}
          </p>
        </div>
      </Entry>

      {others.length > 0 && (
        <ol start={2}>
          {others.map((entry, i) => (
            <li key={entry.id ?? entry.username}>
              <Entry kind={kind} entry={entry} className="flex items-center gap-3 rounded-xl px-3 py-2.5">
                <span className="w-6 shrink-0 text-center text-base font-black tabular-nums" style={{ color: PLACES[i + 1] ?? "#64748b" }}>{i + 2}</span>
                <img src={entryImage(kind, entry)} alt="" loading="lazy" className={cn(image, "h-10 w-10")} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="truncate text-sm font-bold text-slate-100">{entry.username}</span>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-slate-400">{votesText(entry.votes)}</span>
                  </div>
                  {entry.votes !== null && !!first.votes && (
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div className="h-full rounded-full" style={{ width: `${Math.max(2, (entry.votes / first.votes) * 100)}%`, background: color }} />
                    </div>
                  )}
                </div>
              </Entry>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
