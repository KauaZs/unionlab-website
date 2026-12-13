"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fetchJson } from "@/lib/api";
import { emblemOf, seasonTitle, timeLeft, type Season } from "@/lib/seasons";
import SeasonMedal from "./SeasonMedal";

/** The season under way, linking to the wall. Shows nothing until it loads. */
export default function SeasonBanner() {
  const [season, setSeason] = useState<Season | null>(null);
  useEffect(() => {
    fetchJson<{ current: Season }>("/api/public/seasons")
      .then((data) => setSeason(data.current))
      .catch((err) => console.error("Error loading season:", err));
  }, []);
  if (!season) return null;

  const leader = season.results?.bots[0];
  const left = timeLeft(season.endsAt);
  const details = [leader && `${leader.username} na liderança`, left].filter(Boolean).join(" · ");
  return (
    <Link
      href="/temporadas"
      className="group flex items-center gap-4 rounded-2xl border border-slate-800 bg-zinc-950/70 p-4 transition-colors hover:border-slate-600 sm:px-5"
      style={{ borderLeft: `4px solid ${emblemOf(season.emblem).color}` }}
    >
      <SeasonMedal emblem={season.emblem} number={season.id} className="h-14" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-lg font-extrabold text-white">{seasonTitle(season)}</span>
        <span className="block text-sm text-slate-400">{details || "Os votos começaram do zero. Vote no seu favorito!"}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1.5 text-sm font-bold text-slate-200">
        <span className="hidden sm:inline">Ver mural</span>
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
