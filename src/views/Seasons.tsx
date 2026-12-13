"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, Settings } from "lucide-react";
import SeasonMedal from "@/components/seasons/SeasonMedal";
import SeasonRanking, { entryImage, type RankingKind } from "@/components/seasons/SeasonRanking";
import { useApp } from "@/context/AppContext";
import { fetchJson } from "@/lib/api";
import { emblemOf, formatDate, seasonTitle, timeLeft, votesText, type Season } from "@/lib/seasons";
import { SEASON_ADMINS } from "@/lib/site";
import { cn } from "@/lib/utils";

const TABS: { id: RankingKind; label: string }[] = [
  { id: "bots", label: "Bots" },
  { id: "projects", label: "Projetos" },
  { id: "topVoters", label: "Quem mais votou" },
];

/** Wall of seasons: pick one on the shelf and see its ranking. */
export default function Seasons({ initialSeason }: { initialSeason: number | null }) {
  const { user } = useApp();
  const [data, setData] = useState<{ current: Season; past: Season[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(initialSeason);
  const [tab, setTab] = useState<RankingKind>("bots");

  useEffect(() => {
    fetchJson<{ current: Season; past: Season[] }>("/api/public/seasons")
      .then(setData)
      .catch((err) => {
        console.error("Error loading seasons:", err);
        setFailed(true);
      });
  }, []);

  if (!data) {
    return (
      <div className="flex min-h-[400px] items-center justify-center text-slate-400">
        {failed ? "Não foi possível carregar as temporadas. Recarregue a página." : <Loader2 className="h-10 w-10 animate-spin text-slate-600" />}
      </div>
    );
  }

  const all = [data.current, ...data.past];
  const season = all.find((s) => s.id === selectedId) ?? data.current;
  const open = !season.endedAt;
  const { color } = emblemOf(season.emblem);
  const results = season.results ?? { totalVotes: null, voters: null, bots: [], projects: [], topVoters: [] };
  // Old seasons only have the bots.
  const tabs = season.manual ? TABS.slice(0, 1) : TABS;
  const kind = season.manual ? "bots" : tab;

  const select = (id: number) => {
    setSelectedId(id);
    window.history.replaceState(null, "", id === data.current.id ? "/temporadas" : `/temporadas?t=${id}`);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Mural das temporadas</h1>
          <p className="mt-2 max-w-xl text-base text-slate-400">Cada temporada começa com os votos zerados. Quem tiver mais votos no fim entra pro mural.</p>
        </div>
        {user && SEASON_ADMINS.includes(user.id) && (
          <Link href="/admin/temporadas" className="flex h-10 items-center gap-2 rounded-xl border border-slate-700 px-4 text-sm font-bold text-slate-200 hover:border-slate-500 hover:text-white">
            <Settings className="h-4 w-4" />
            Gerenciar
          </Link>
        )}
      </div>

      {/* Shelf */}
      <nav aria-label="Temporadas" className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        {all.map((s) => {
          const champion = s.results?.bots[0];
          const active = s.id === season.id;
          return (
            <button
              key={s.id}
              onClick={() => select(s.id)}
              aria-pressed={active}
              className={cn("flex w-40 shrink-0 flex-col items-center rounded-2xl border p-4 text-center transition-colors", active ? "bg-white/[0.05]" : "border-slate-800 bg-zinc-950/60 hover:border-slate-600")}
              style={active ? { borderColor: emblemOf(s.emblem).color } : undefined}
            >
              <SeasonMedal emblem={s.emblem} number={s.id} className="h-20" />
              <span className="mt-3 w-full truncate text-sm font-extrabold text-white">{s.name || `Temporada ${s.id}`}</span>
              {!s.endedAt ? (
                <span className="mt-1 text-sm font-semibold text-emerald-400">Em andamento</span>
              ) : champion ? (
                <span className="mt-1 flex w-full items-center justify-center gap-1.5 text-sm text-slate-400">
                  <img src={entryImage("bots", champion)} alt="" className="h-5 w-5 rounded-md object-cover" />
                  <span className="truncate">{champion.username}</span>
                </span>
              ) : (
                <span className="mt-1 text-sm text-slate-500">Sem campeão</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Selected season */}
      <section className="grid gap-8 rounded-3xl border border-slate-800 bg-zinc-950/70 p-5 sm:p-8 lg:grid-cols-[260px_1fr]">
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <SeasonMedal emblem={season.emblem} number={season.id} className="h-36 sm:h-44" />
          <h2 className="mt-5 text-2xl font-extrabold leading-tight text-white">{seasonTitle(season)}</h2>
          {season.tagline && <p className="mt-2 text-base text-slate-300">{season.tagline}</p>}
          <p className="mt-3 text-sm text-slate-400">
            {open ? `Desde ${formatDate(season.startedAt)}` : `${formatDate(season.startedAt)} a ${formatDate(season.endedAt!)}`}
            {open && season.endsAt && <span className="block font-bold" style={{ color }}>{timeLeft(season.endsAt)}</span>}
          </p>
          {results.totalVotes !== null && (
            <p className="mt-3 text-sm text-slate-400">
              <b className="text-lg font-black text-white">{votesText(results.totalVotes)}</b>
              {results.voters !== null && <span className="block">de {results.voters} {results.voters === 1 ? "pessoa" : "pessoas"}</span>}
            </p>
          )}
        </div>

        <div className="min-w-0 space-y-4">
          {tabs.length > 1 && (
            <div role="tablist" aria-label="Ranking" className="flex gap-1 rounded-xl border border-slate-800 bg-black/40 p-1">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={kind === t.id}
                  onClick={() => setTab(t.id)}
                  className={cn("flex-1 rounded-lg px-2 py-2 text-sm font-bold transition-colors", kind === t.id ? "bg-white text-black" : "text-slate-400 hover:text-white")}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}
          <SeasonRanking kind={kind} entries={results[kind]} open={open} color={color} />
        </div>
      </section>
    </div>
  );
}
