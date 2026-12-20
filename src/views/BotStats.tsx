"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Lock, TrendingDown, TrendingUp } from "lucide-react";
import SeasonMedal from "@/components/seasons/SeasonMedal";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/AppContext";
import { startLogin } from "@/lib/api";
import { seasonTitle, timeLeft, votesText } from "@/lib/seasons";
import { cn } from "@/lib/utils";
import { BadgeSection, WebhookSection } from "./bot-stats/OwnerTools";

interface Day {
  day: string;
  votes: number;
  voters: number;
}

interface BotStatsData {
  bot: { id: string; username: string; avatar: string | null };
  season: { id: number; name: string; emblem: string; color: string; endsAt: string | null };
  seasonVotes: number;
  allTimeVotes: number;
  voters: number;
  lastWeek: number;
  weekBefore: number;
  /** Null while rankings are hidden (anonymous-vote event). */
  position: number | null;
  ranked: number | null;
  ahead: { username: string; gap: number } | null;
  days: Day[];
  topVoters: { id: string; username: string; avatar: string | null; votes: number }[];
}

const BAR = "#818cf8";
const card = "rounded-3xl border border-slate-800 bg-zinc-950/70 p-5 sm:p-6";
const avatar = (id: string, hash: string | null) => (hash ? `https://cdn.discordapp.com/avatars/${id}/${hash}.png?size=64` : "https://cdn.discordapp.com/embed/avatars/0.png");
/** "2026-12-14" → "14 de dez." (the day is already in Brasília). */
const dayLabel = (day: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) => new Date(`${day}T12:00:00Z`).toLocaleDateString("pt-BR", { ...opts, timeZone: "UTC" });

function Tile({ label, value, hint }: { label: string; value: string; hint?: React.ReactNode }) {
  return (
    <div className={card}>
      <p className="text-sm font-semibold text-slate-400">{label}</p>
      <p className="mt-1 text-3xl font-black tabular-nums text-white">{value}</p>
      {hint && <div className="mt-1 text-sm text-slate-400">{hint}</div>}
    </div>
  );
}

/** Votes per day: one series, so one color and no legend; each bar shows its numbers on hover or focus. */
function DailyChart({ days }: { days: Day[] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(1, ...days.map((d) => d.votes));
  const shown = active === null ? null : days[active];
  const ticks = [0, Math.floor(days.length / 2), days.length - 1];

  return (
    <div>
      <div className="mb-3 flex h-6 items-baseline gap-2 text-sm" aria-live="polite">
        {shown ? (
          <>
            <b className="text-base font-black tabular-nums text-white">{votesText(shown.votes)}</b>
            <span className="text-slate-400">
              {dayLabel(shown.day, { weekday: "short", day: "numeric", month: "short" })} · {shown.voters} {shown.voters === 1 ? "pessoa" : "pessoas"}
            </span>
          </>
        ) : (
          <span className="text-slate-500">Passe o mouse ou toque numa barra para ver o dia.</span>
        )}
      </div>
      <div className="relative">
        <span className="absolute -top-2 right-0 text-xs tabular-nums text-slate-500">{max}</span>
        <div className="absolute inset-x-0 top-0 border-t border-dashed border-slate-800" aria-hidden />
        <div className="flex h-44 items-end gap-[2px] border-b border-slate-700" role="list" aria-label="Votos por dia nos últimos 30 dias" onMouseLeave={() => setActive(null)}>
          {days.map((d, i) => (
            <button
              key={d.day}
              type="button"
              role="listitem"
              aria-label={`${dayLabel(d.day)}: ${votesText(d.votes)}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              className="group flex h-full flex-1 items-end outline-none"
            >
              <span
                className={cn("block w-full rounded-t-[4px] transition-opacity", active !== null && active !== i ? "opacity-50" : "opacity-100", "group-focus-visible:ring-2 group-focus-visible:ring-white")}
                style={{ height: d.votes ? `${Math.max(2, (d.votes / max) * 100)}%` : 2, background: d.votes ? BAR : "#334155" }}
              />
            </button>
          ))}
        </div>
        <div className="relative mt-2 h-4 text-xs text-slate-500">
          {ticks.map((i) => (
            <span key={i} className="absolute" style={{ left: `${(i / (days.length - 1)) * 100}%`, transform: i === 0 ? undefined : i === days.length - 1 ? "translateX(-100%)" : "translateX(-50%)" }}>
              {i === days.length - 1 ? "hoje" : dayLabel(days[i].day)}
            </span>
          ))}
        </div>
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer font-semibold text-slate-400 hover:text-white">Ver em tabela</summary>
        <table className="mt-3 w-full text-left">
          <thead className="text-slate-500">
            <tr>
              <th className="py-1 font-semibold">Dia</th>
              <th className="py-1 text-right font-semibold">Votos</th>
              <th className="py-1 text-right font-semibold">Pessoas</th>
            </tr>
          </thead>
          <tbody className="tabular-nums text-slate-200">
            {[...days].reverse().map((d) => (
              <tr key={d.day} className="border-t border-slate-900">
                <td className="py-1">{dayLabel(d.day, { weekday: "short", day: "numeric", month: "short" })}</td>
                <td className="py-1 text-right">{d.votes}</td>
                <td className="py-1 text-right">{d.voters}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

export default function BotStats({ id }: { id: string }) {
  const { user, authToken } = useApp();
  const [data, setData] = useState<BotStatsData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authToken) return;
    fetch(`/api/public/bots/${id}/stats`, { headers: { Authorization: `Bearer ${authToken}` } })
      .then(async (res) => {
        const body = await res.json().catch(() => null);
        if (!res.ok) throw new Error(body?.error || "Não foi possível carregar as estatísticas.");
        setData(body);
      })
      .catch((err: Error) => setError(err.message));
  }, [id, authToken]);

  if (!data) {
    return (
      <div className="mx-auto flex min-h-[400px] max-w-md flex-col items-center justify-center gap-4 text-center">
        {error || !user ? (
          <>
            <Lock className="h-10 w-10 text-slate-600" />
            <h1 className="text-xl font-extrabold text-white">Estatísticas do bot</h1>
            <p className="text-base text-slate-400">{error ?? "Entre com a conta do Discord do dono do bot."}</p>
            {!user && !error && <Button onClick={startLogin} variant="premium">Entrar com o Discord</Button>}
            <Link href={`/bot/${id}`} className="text-sm font-bold text-slate-400 hover:text-white">Voltar para o bot</Link>
          </>
        ) : (
          <Loader2 className="h-10 w-10 animate-spin text-slate-600" />
        )}
      </div>
    );
  }

  const change = data.weekBefore ? Math.round(((data.lastWeek - data.weekBefore) / data.weekBefore) * 100) : null;
  const left = timeLeft(data.season.endsAt);
  const Trend = change !== null && change < 0 ? TrendingDown : TrendingUp;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link href={`/bot/${id}`} className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-400 hover:text-white">
          <ArrowLeft className="h-4 w-4" />
          Voltar para o bot
        </Link>
        <div className="mt-4 flex items-center gap-4">
          <img src={avatar(data.bot.id, data.bot.avatar)} alt="" className="h-14 w-14 rounded-2xl object-cover" />
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">Estatísticas de {data.bot.username}</h1>
            <p className="text-base text-slate-400">Só você, dono do bot, vê esta página.</p>
          </div>
        </div>
      </div>

      {/* Where the bot stands in the season */}
      <section className={cn(card, "flex flex-col gap-5 sm:flex-row sm:items-center")} style={{ borderLeft: `4px solid ${data.season.color}` }}>
        <SeasonMedal emblem={data.season.emblem} number={data.season.id} className="h-20" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-400">{seasonTitle(data.season)}{left ? ` · ${left}` : ""}</p>
          {data.position === null ? (
            <p className="mt-1 text-xl font-extrabold text-white">
              {data.ranked === null ? "O ranking está escondido durante o evento Voto Anônimo." : "Seu bot ainda não recebeu votos nesta temporada."}
            </p>
          ) : (
            <>
              <p className="mt-1 text-3xl font-black text-white">{data.position}º lugar <span className="text-lg font-bold text-slate-400">de {data.ranked}</span></p>
              <p className="mt-1 text-base text-slate-300">
                {data.ahead ? (
                  <>Faltam <b className="text-white">{votesText(data.ahead.gap)}</b> para passar <b className="text-white">{data.ahead.username}</b>.</>
                ) : (
                  "Seu bot lidera a temporada. Continue assim!"
                )}
              </p>
            </>
          )}
        </div>
        <Link href="/temporadas" className="shrink-0 text-sm font-bold text-slate-300 hover:text-white">Ver mural</Link>
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="Votos na temporada" value={data.seasonVotes.toLocaleString("pt-BR")} />
        <Tile
          label="Últimos 7 dias"
          value={data.lastWeek.toLocaleString("pt-BR")}
          hint={
            change === null ? (
              "sem votos na semana anterior"
            ) : (
              <span className="flex items-center gap-1">
                <Trend className={cn("h-4 w-4", change < 0 ? "text-red-400" : "text-emerald-400")} aria-hidden />
                {change >= 0 ? "+" : ""}
                {change}% em relação à semana anterior
              </span>
            )
          }
        />
        <Tile label="Pessoas que votaram" value={data.voters.toLocaleString("pt-BR")} hint="nesta temporada" />
        <Tile label="Votos desde sempre" value={data.allTimeVotes.toLocaleString("pt-BR")} hint="somando todas as temporadas" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className={card}>
          <h2 className="mb-4 text-lg font-extrabold text-white">Votos por dia</h2>
          {data.days.some((d) => d.votes > 0) ? (
            <DailyChart days={data.days} />
          ) : (
            <p className="rounded-2xl border border-dashed border-slate-800 px-5 py-12 text-center text-base text-slate-400">Nenhum voto nos últimos 30 dias. Divulgue o link do seu bot para começar!</p>
          )}
        </section>

        <section className={card}>
          <h2 className="text-lg font-extrabold text-white">Quem mais votou</h2>
          <p className="mb-4 text-sm text-slate-400">Nesta temporada. Que tal agradecer?</p>
          {data.topVoters.length === 0 ? (
            <p className="text-sm text-slate-400">Ninguém votou ainda nesta temporada.</p>
          ) : (
            <ol className="space-y-1">
              {data.topVoters.map((v, i) => (
                <li key={v.id}>
                  <Link href={`/user/${v.id}`} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-white/[0.04]">
                    <span className="w-5 text-center text-sm font-black tabular-nums text-slate-400">{i + 1}</span>
                    <img src={avatar(v.id, v.avatar)} alt="" className="h-8 w-8 rounded-full object-cover" />
                    <span className="min-w-0 flex-1 truncate text-sm font-bold text-slate-100">{v.username}</span>
                    <span className="text-sm tabular-nums text-slate-400">{v.votes}</span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <BadgeSection id={id} name={data.bot.username} />
        <WebhookSection id={id} />
      </div>
    </div>
  );
}
