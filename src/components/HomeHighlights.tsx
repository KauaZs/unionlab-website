"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Mail, Sparkles, Users, Zap, type LucideIcon } from "lucide-react";
import SeasonMedal from "@/components/seasons/SeasonMedal";
import { fetchJson } from "@/lib/api";
import { christmasSeason } from "@/lib/christmas";
import { emblemOf, seasonTitle, timeLeft, type Season } from "@/lib/seasons";
import type { EventData } from "@/lib/types";
import { wrappedSeason } from "@/lib/wrapped";
import { cn } from "@/lib/utils";

interface Tile {
  key: string;
  href?: string;
  /** Either a lucide icon in a tinted square, or any node (the season medal). */
  icon: LucideIcon | React.ReactNode;
  color: string;
  title: string;
  text: string;
  /** 0 to 1, drawn as a thin bar under the text. */
  progress?: number;
}

const isIcon = (icon: Tile["icon"]): icon is LucideIcon => typeof icon === "function" || (typeof icon === "object" && icon !== null && "render" in icon);

function HighlightTile({ tile }: { tile: Tile }) {
  const { icon: Icon, color } = tile;
  const body = (
    <>
      {isIcon(Icon) ? (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ background: `${color}1f` }}>
          <Icon className="h-5 w-5" style={{ color }} />
        </span>
      ) : (
        Icon
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-extrabold text-white">{tile.title}</span>
        <span className="block truncate text-sm text-slate-400">{tile.text}</span>
        {tile.progress !== undefined && (
          <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-slate-800">
            <span className="block h-full rounded-full" style={{ width: `${Math.max(2, Math.min(100, tile.progress * 100))}%`, background: color }} />
          </span>
        )}
      </span>
      {tile.href && <ArrowRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />}
    </>
  );
  const className = "group flex h-full items-center gap-3.5 rounded-2xl border border-slate-800/80 bg-zinc-950/70 p-4 transition-colors";
  return tile.href ? (
    <Link href={tile.href} className={cn(className, "hover:border-slate-600")}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}

/** Everything going on right now (event, season, Christmas, recap) as one row of matching cards. */
export default function HomeHighlights({ event }: { event: EventData | null }) {
  const [season, setSeason] = useState<Season | null>(null);
  useEffect(() => {
    fetchJson<{ current: Season }>("/api/public/seasons")
      .then((data) => setSeason(data.current))
      .catch((err) => console.error("Error loading season:", err));
  }, []);

  const tiles: Tile[] = [];
  if (event?.active) {
    const goal = event.key === "community_goal";
    const progress = goal && event.progress ? event.progress : null;
    tiles.push({
      key: "event",
      icon: goal ? Users : Zap,
      color: goal ? "#f59e0b" : "#38bdf8",
      title: goal ? "Meta da comunidade" : event.name,
      text: goal
        ? progress ? `${progress.current} de ${progress.target} votos · VIP +3 dias` : "Vote hoje e ganhe VIP +3 dias"
        : `${event.multiplier}x unicoins por voto hoje`,
      progress: progress ? progress.current / progress.target : undefined,
    });
  }
  if (season) {
    const leader = season.results?.bots[0];
    tiles.push({
      key: "season",
      href: "/temporadas",
      icon: <SeasonMedal emblem={season.emblem} number={season.id} className="h-11" />,
      color: emblemOf(season.emblem).color,
      title: seasonTitle(season),
      text: [leader && `${leader.username} na liderança`, timeLeft(season.endsAt)].filter(Boolean).join(" · ") || "Os votos começaram do zero",
    });
  }
  const christmas = christmasSeason();
  if (christmas) {
    const writing = christmas === "writing";
    tiles.push({
      key: "christmas",
      href: "/natal",
      icon: Mail,
      color: "#ef4444",
      title: writing ? "Cartas de Natal" : "Suas cartas chegaram",
      text: writing ? "Carta surpresa no dia 25" : "Abra a sua no Correio do Noel",
    });
  }
  const wrapped = wrappedSeason();
  if (wrapped.open) {
    tiles.push({ key: "wrapped", href: "/retrospectiva", icon: Sparkles, color: "#a78bfa", title: `Retrospectiva ${wrapped.year}`, text: "Seu ano na Union Lab" });
  }
  if (!tiles.length) return null;

  return (
    // Phones: a row that slides sideways, so the cards don't push the bots down.
    <section
      aria-label="Acontecendo agora"
      className={cn(
        "-mx-4 flex snap-x gap-3 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0",
        tiles.length >= 3 && "lg:grid-cols-3",
        tiles.length === 4 && "xl:grid-cols-4"
      )}
    >
      {tiles.map((tile) => (
        <div key={tile.key} className={cn("shrink-0 snap-start sm:w-auto", tiles.length > 1 ? "w-[80%]" : "w-full")}>
          <HighlightTile tile={tile} />
        </div>
      ))}
    </section>
  );
}
