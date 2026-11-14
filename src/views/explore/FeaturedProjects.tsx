"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Sparkles, Star, Trophy } from "lucide-react";
import ProjectCard from "@/components/ProjectCard";
import { PROJECT_TYPES, type ExploreTab } from "@/lib/projectTypes";
import { cn } from "@/lib/utils";
import type { Project } from "@/lib/types";
import { SectionTitle } from "./shared";

type Mode = "votes" | "rating";

const SHOWN = 3;

const MODES: { id: Mode; label: string; icon: typeof Trophy }[] = [
  { id: "votes", label: "Mais votados", icon: Trophy },
  { id: "rating", label: "Melhor avaliados", icon: Star },
];

/** Top projects of every type, shown on the main (Bots) tab so they get seen without switching tabs. */
export default function FeaturedProjects({ projects, onOpenTab }: { projects: Project[]; onOpenTab: (tab: ExploreTab) => void }) {
  const [mode, setMode] = useState<Mode>("votes");

  const top = useMemo(() => {
    if (mode === "rating") {
      return projects
        .filter((p) => (p.feedbackCount ?? 0) > 0)
        .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || (b.feedbackCount ?? 0) - (a.feedbackCount ?? 0) || b.votes - a.votes)
        .slice(0, SHOWN);
    }
    return [...projects].sort((a, b) => b.votes - a.votes || (b.rating ?? 0) - (a.rating ?? 0)).slice(0, SHOWN);
  }, [projects, mode]);

  // Rank by votes, so the #1-#3 medals mean the same thing as on the project tabs.
  const rankById = useMemo(() => {
    const map = new Map<string, number>();
    [...projects]
      .filter((p) => p.votes > 0)
      .sort((a, b) => b.votes - a.votes)
      .forEach((p, i) => map.set(p.id, i + 1));
    return map;
  }, [projects]);

  const counts = useMemo(() => {
    const c = new Map<string, number>();
    for (const p of projects) c.set(p.type, (c.get(p.type) ?? 0) + 1);
    return c;
  }, [projects]);

  if (projects.length === 0) return null;

  return (
    <section className="space-y-4">
      <SectionTitle
        action={
          <div className="flex gap-1 rounded-xl border border-slate-900 bg-zinc-950/60 p-1">
            {MODES.map((m) => {
              const Icon = m.icon;
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  aria-pressed={active}
                  className={cn(
                    "flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-bold normal-case tracking-normal transition-colors",
                    active ? "bg-white text-black" : "text-slate-400 hover:text-white"
                  )}
                >
                  <Icon className="h-3 w-3" />
                  {m.label}
                </button>
              );
            })}
          </div>
        }
      >
        <span className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-fuchsia-400" />
          Projetos em destaque
        </span>
      </SectionTitle>

      {top.length === 0 ? (
        <p className="rounded-2xl border border-slate-900 bg-zinc-950/60 py-10 text-center text-sm font-medium text-slate-500">
          Nenhum projeto foi avaliado ainda. Seja o primeiro a avaliar!
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {top.map((p) => (
            <ProjectCard key={p.id} project={p} rank={rankById.get(p.id)} />
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500">Ver todos:</span>
        {PROJECT_TYPES.filter((t) => (counts.get(t.id) ?? 0) > 0).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onOpenTab(t.id)}
              className="group flex items-center gap-1.5 rounded-full border border-slate-800 bg-zinc-950/60 px-3 py-1.5 text-xs font-bold text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
            >
              <Icon className={cn("h-3.5 w-3.5", t.text)} />
              {t.plural}
              <span className="text-[10px] text-slate-500">{counts.get(t.id)}</span>
              <ArrowRight className="h-3 w-3 text-slate-600 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-300" />
            </button>
          );
        })}
      </div>
    </section>
  );
}
