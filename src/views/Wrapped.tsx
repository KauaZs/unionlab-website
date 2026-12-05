"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Download, Flame, Heart, Loader2, LogIn, RotateCcw, Sparkles, Trophy, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { fetchJson, startLogin } from "@/lib/api";
import { MONTHS, formatNumber, wrappedSeason, type WrappedData } from "@/lib/wrapped";
import { renderShareCard } from "@/components/wrapped/shareCard";
import { botAvatarUrl } from "@/components/BotCard";
import { userAvatarUrl } from "@/components/ProjectCard";
import { cn } from "@/lib/utils";

const SLIDE_SECONDS = 6;
/** Below this, a press counts as a tap (navigate); above, it was a hold (pause). */
const TAP_MS = 250;

/** Counts up to `value` once mounted. */
function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1300;
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = duration ? Math.min(1, (t - start) / duration) : 1;
      setShown(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <>
      {formatNumber(shown)}
      {suffix}
    </>
  );
}

const Kicker = ({ children, delay = 0 }: { children: ReactNode; delay?: number }) => (
  <p className="wrapped-rise text-sm font-extrabold uppercase tracking-[0.2em] text-white/70" style={{ animationDelay: `${delay}ms` }}>
    {children}
  </p>
);
const Big = ({ children, delay = 150, className }: { children: ReactNode; delay?: number; className?: string }) => (
  <p className={cn("wrapped-pop text-7xl font-black leading-none tracking-tight text-white sm:text-8xl", className)} style={{ animationDelay: `${delay}ms` }}>
    {children}
  </p>
);
const Line = ({ children, delay = 400, className }: { children: ReactNode; delay?: number; className?: string }) => (
  <p className={cn("wrapped-rise text-xl font-bold leading-snug text-white/90", className)} style={{ animationDelay: `${delay}ms` }}>
    {children}
  </p>
);

interface Slide {
  id: string;
  background: string;
  content: ReactNode;
  /** The final slide waits for the user instead of advancing. */
  final?: boolean;
}

function buildSlides(d: WrappedData, onDownload: () => void, downloading: boolean, onReplay: () => void): Slide[] {
  const s = d.stats;
  const slides: Slide[] = [];
  const avatar = userAvatarUrl(d.user.id, d.user.avatar);

  slides.push({
    id: "intro",
    background: "radial-gradient(120% 80% at 20% 0%, #6366f1 0%, transparent 60%), radial-gradient(90% 70% at 100% 100%, #c026d3 0%, transparent 60%), #0b0820",
    content: (
      <div className="flex flex-col items-center gap-6 text-center">
        <img src={avatar} alt="" className="wrapped-pop h-28 w-28 rounded-full object-cover ring-4 ring-white/80" />
        <Kicker delay={250}>Union Lab</Kicker>
        <p className="wrapped-pop text-5xl font-black leading-[1.05] tracking-tight text-white" style={{ animationDelay: "350ms" }}>
          Sua Retrospectiva {d.year}
        </p>
        <Line delay={650}>Bora relembrar seu ano, {d.user.username}?</Line>
      </div>
    ),
  });

  if (s.votes > 0) {
    const pct = d.votePercentile;
    slides.push({
      id: "votes",
      background: "radial-gradient(100% 70% at 0% 100%, #f97316 0%, transparent 60%), radial-gradient(90% 60% at 100% 0%, #e11d48 0%, transparent 55%), #1a0a0a",
      content: (
        <div className="space-y-5">
          <Kicker>Este ano você deu</Kicker>
          <Big>
            <CountUp value={s.votes} />
          </Big>
          <Line>
            votos em {s.distinctBots} {s.distinctBots === 1 ? "bot" : "bots"}
            {s.distinctProjects > 0 && ` e apoiou ${s.distinctProjects} ${s.distinctProjects === 1 ? "projeto" : "projetos"}`}
          </Line>
          {pct !== null && (
            <p className="wrapped-rise inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-extrabold text-white" style={{ animationDelay: "800ms" }}>
              <Flame className="h-4 w-4 text-orange-300" />
              {pct >= 100 ? "Ninguém votou mais que você!" : `Você votou mais que ${pct}% da comunidade`}
            </p>
          )}
        </div>
      ),
    });
  }

  if (d.favoriteBot) {
    const bot = d.favoriteBot;
    const img = botAvatarUrl(bot.id, bot.avatar).replace("size=128", "size=256");
    slides.push({
      id: "favorite-bot",
      background: "#0a0a12",
      content: (
        <>
          <img src={img} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-150 object-cover opacity-50 blur-3xl saturate-150" />
          <div className="relative flex flex-col items-center gap-6 text-center">
            <Kicker>Seu bot favorito foi</Kicker>
            <img src={img} alt="" className="wrapped-pop h-36 w-36 rounded-[2rem] object-cover shadow-2xl shadow-black/60 ring-4 ring-white/80" style={{ animationDelay: "200ms" }} />
            <p className="wrapped-pop text-5xl font-black tracking-tight text-white" style={{ animationDelay: "450ms" }}>
              {bot.username}
            </p>
            <Line delay={750}>
              Você votou <CountUp value={bot.votes} /> {bot.votes === 1 ? "vez" : "vezes"} nele
            </Line>
          </div>
        </>
      ),
    });
  }

  if (d.bestMonth !== null) {
    const max = Math.max(...d.months, 1);
    slides.push({
      id: "months",
      background: "radial-gradient(100% 70% at 100% 0%, #14b8a6 0%, transparent 60%), radial-gradient(80% 60% at 0% 100%, #2563eb 0%, transparent 60%), #04121a",
      content: (
        <div className="space-y-6">
          <Kicker>Seu mês mais ativo foi</Kicker>
          <p className="wrapped-pop text-6xl font-black tracking-tight text-white" style={{ animationDelay: "150ms" }}>
            {MONTHS[d.bestMonth]}
          </p>
          <div className="flex h-40 items-end gap-1.5" aria-label="Votos por mês">
            {d.months.map((v, i) => (
              <div key={i} className="flex h-full flex-1 flex-col items-center gap-1.5">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className={cn("wrapped-bar w-full rounded-t-md", i === d.bestMonth ? "bg-white" : "bg-white/30")}
                    style={{ height: `${Math.max(4, (v / max) * 100)}%`, animationDelay: `${300 + i * 60}ms` }}
                    title={`${MONTHS[i]}: ${v} votos`}
                  />
                </div>
                <span className="text-[10px] font-bold text-white/60">{MONTHS[i][0]}</span>
              </div>
            ))}
          </div>
        </div>
      ),
    });
  }

  if (s.unicoinsEarned > 0 || s.unicoinsSpent > 0) {
    slides.push({
      id: "unicoins",
      background: "radial-gradient(100% 70% at 50% 0%, #f59e0b 0%, transparent 60%), radial-gradient(80% 60% at 100% 100%, #ca8a04 0%, transparent 60%), #160f02",
      content: (
        <div className="space-y-5">
          <Kicker>Você ganhou</Kicker>
          <Big>
            <CountUp value={s.unicoinsEarned} />
          </Big>
          <Line>unicoins em {d.year}</Line>
          {s.unicoinsSpent > 0 && (
            <Line delay={800} className="text-white/70">
              …e gastou <CountUp value={s.unicoinsSpent} /> com banners, códigos e afins.
            </Line>
          )}
        </div>
      ),
    });
  }

  if (s.repsGiven + s.repsReceived + s.reviews > 0) {
    const rows = [
      { label: "reps enviadas", value: s.repsGiven },
      { label: "reps recebidas", value: s.repsReceived },
      { label: "avaliações escritas", value: s.reviews },
    ].filter((r) => r.value > 0);
    slides.push({
      id: "community",
      background: "radial-gradient(100% 70% at 0% 0%, #ec4899 0%, transparent 60%), radial-gradient(80% 60% at 100% 100%, #8b5cf6 0%, transparent 60%), #17061a",
      content: (
        <div className="space-y-6">
          <Kicker>
            <span className="inline-flex items-center gap-2">
              <Heart className="h-4 w-4 fill-rose-300 text-rose-300" />
              Você fez a comunidade girar
            </span>
          </Kicker>
          <div className="space-y-4">
            {rows.map((r, i) => (
              <div key={r.label} className="wrapped-rise flex items-baseline gap-3" style={{ animationDelay: `${200 + i * 220}ms` }}>
                <span className="text-6xl font-black tracking-tight text-white">
                  <CountUp value={r.value} />
                </span>
                <span className="text-lg font-bold text-white/80">{r.label}</span>
              </div>
            ))}
          </div>
        </div>
      ),
    });
  }

  if (s.bestStreak > 1) {
    slides.push({
      id: "streak",
      background: "radial-gradient(100% 70% at 50% 100%, #ef4444 0%, transparent 60%), radial-gradient(80% 60% at 0% 0%, #f97316 0%, transparent 60%), #1a0606",
      content: (
        <div className="space-y-5">
          <Kicker>Sua maior sequência</Kicker>
          <Big>
            <CountUp value={s.bestStreak} />
          </Big>
          <Line>dias seguidos sem deixar o streak cair 🔥</Line>
        </div>
      ),
    });
  }

  if (s.racesPlayed > 0) {
    const rate = Math.round((s.racesWon / s.racesPlayed) * 100);
    slides.push({
      id: "races",
      background: "radial-gradient(100% 70% at 100% 0%, #22c55e 0%, transparent 60%), radial-gradient(80% 60% at 0% 100%, #0d9488 0%, transparent 60%), #04140c",
      content: (
        <div className="space-y-5">
          <Kicker>Nas pistas você correu</Kicker>
          <Big>
            <CountUp value={s.racesPlayed} />
          </Big>
          <Line>{s.racesPlayed === 1 ? "corrida" : "corridas"}</Line>
          <p className="wrapped-rise inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-extrabold text-white" style={{ animationDelay: "800ms" }}>
            <Trophy className="h-4 w-4 text-amber-300" />
            {s.racesWon} {s.racesWon === 1 ? "vitória" : "vitórias"} · {rate}% de aproveitamento
          </p>
        </div>
      ),
    });
  }

  if (s.bannersBought + s.codesBought > 0) {
    slides.push({
      id: "collection",
      background: "radial-gradient(100% 70% at 0% 100%, #0ea5e9 0%, transparent 60%), radial-gradient(80% 60% at 100% 0%, #6366f1 0%, transparent 60%), #050c1c",
      content: (
        <div className="space-y-6">
          <Kicker>Sua coleção cresceu</Kicker>
          {s.bannersBought > 0 && (
            <div className="wrapped-rise flex items-baseline gap-3" style={{ animationDelay: "200ms" }}>
              <span className="text-7xl font-black text-white">
                <CountUp value={s.bannersBought} />
              </span>
              <span className="text-xl font-bold text-white/80">{s.bannersBought === 1 ? "banner novo" : "banners novos"}</span>
            </div>
          )}
          {s.codesBought > 0 && (
            <div className="wrapped-rise flex items-baseline gap-3" style={{ animationDelay: "450ms" }}>
              <span className="text-7xl font-black text-white">
                <CountUp value={s.codesBought} />
              </span>
              <span className="text-xl font-bold text-white/80">{s.codesBought === 1 ? "código comprado" : "códigos comprados"}</span>
            </div>
          )}
        </div>
      ),
    });
  }

  if (s.botVotesReceived > 0 || s.projectsPublished > 0) {
    slides.push({
      id: "creator",
      background: "radial-gradient(100% 70% at 100% 100%, #d946ef 0%, transparent 60%), radial-gradient(80% 60% at 0% 0%, #6366f1 0%, transparent 60%), #120618",
      content: (
        <div className="space-y-5">
          <Kicker>E você também criou</Kicker>
          {s.botVotesReceived > 0 && (
            <>
              <Big>
                <CountUp value={s.botVotesReceived} />
              </Big>
              <Line>votos recebidos pelos seus {s.botsOwned === 1 ? "bot" : "bots"}</Line>
            </>
          )}
          {s.projectsPublished > 0 && (
            <Line delay={s.botVotesReceived > 0 ? 800 : 300} className={s.botVotesReceived > 0 ? "text-white/75" : "text-3xl font-black"}>
              {s.projectsPublished} {s.projectsPublished === 1 ? "projeto publicado" : "projetos publicados"} na Union Lab
            </Line>
          )}
        </div>
      ),
    });
  }

  slides.push({
    id: "persona",
    background: "radial-gradient(110% 80% at 50% 0%, #818cf8 0%, transparent 55%), radial-gradient(90% 70% at 50% 100%, #e879f9 0%, transparent 55%), #0a0718",
    content: (
      <div className="flex flex-col items-center gap-5 text-center">
        <Kicker>Seu perfil de {d.year}</Kicker>
        <Sparkles className="wrapped-pop h-12 w-12 text-white" style={{ animationDelay: "150ms" }} />
        <p className="wrapped-pop bg-gradient-to-r from-indigo-200 via-white to-fuchsia-200 bg-clip-text text-5xl font-black leading-tight tracking-tight text-transparent" style={{ animationDelay: "300ms" }}>
          {d.persona.title}
        </p>
        <Line delay={700} className="max-w-xs">
          {d.persona.description}
        </Line>
      </div>
    ),
  });

  const tiles = [
    { label: "votos", value: s.votes },
    { label: "unicoins", value: s.unicoinsEarned },
    { label: "reps", value: s.repsReceived },
    { label: "dias de streak", value: s.bestStreak },
  ].filter((t) => t.value > 0);

  slides.push({
    id: "summary",
    final: true,
    background: "radial-gradient(100% 60% at 20% 0%, #4f46e5 0%, transparent 60%), radial-gradient(90% 60% at 100% 100%, #a21caf 0%, transparent 60%), #08061a",
    content: (
      <div className="flex flex-col items-center gap-5 text-center">
        <img src={avatar} alt="" className="h-20 w-20 rounded-full object-cover ring-4 ring-white/80" />
        <div>
          <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-white/70">Retrospectiva {d.year}</p>
          <p className="mt-1 text-3xl font-black text-white">{d.user.username}</p>
        </div>
        {tiles.length > 0 && (
          <div className="grid w-full grid-cols-2 gap-2.5">
            {tiles.map((t) => (
              <div key={t.label} className="rounded-2xl bg-white/10 p-3 ring-1 ring-white/15">
                <p className="text-2xl font-black text-white">{formatNumber(t.value)}</p>
                <p className="text-[11px] font-bold text-white/65">{t.label}</p>
              </div>
            ))}
          </div>
        )}
        <p className="text-lg font-black text-white">{d.persona.title}</p>
        <div className="flex w-full flex-col gap-2" data-no-nav>
          <button
            type="button"
            onClick={onDownload}
            disabled={downloading}
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-white text-sm font-extrabold text-black transition-colors hover:bg-zinc-200 disabled:opacity-60"
          >
            {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Baixar imagem pra compartilhar
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-white/10 text-sm font-bold text-white ring-1 ring-white/20 transition-colors hover:bg-white/15"
          >
            <RotateCcw className="h-4 w-4" />
            Ver de novo
          </button>
        </div>
      </div>
    ),
  });

  return slides;
}

function StoryPlayer({ slides, onClose }: { slides: Slide[]; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const pressStart = useRef(0);
  const slide = slides[index];

  const next = useCallback(() => setIndex((i) => Math.min(i + 1, slides.length - 1)), [slides.length]);
  const prev = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, onClose]);

  const fromControl = (target: EventTarget) => (target as HTMLElement).closest("[data-no-nav], button, a");

  return (
    <div
      className="relative mx-auto h-[min(calc(100dvh-150px),760px)] min-h-[540px] w-full max-w-[420px] select-none overflow-hidden rounded-[2rem] shadow-2xl shadow-black/60 ring-1 ring-white/10"
      style={{ background: slide.background }}
      onPointerDown={(e) => {
        if (fromControl(e.target)) return;
        pressStart.current = Date.now();
        setPaused(true);
      }}
      onPointerUp={(e) => {
        if (fromControl(e.target) || !pressStart.current) return;
        const held = Date.now() - pressStart.current;
        pressStart.current = 0;
        setPaused(false);
        if (held > TAP_MS) return;
        const rect = e.currentTarget.getBoundingClientRect();
        if (e.clientX - rect.left < rect.width * 0.3) prev();
        else next();
      }}
      onPointerLeave={() => {
        pressStart.current = 0;
        setPaused(false);
      }}
      role="region"
      aria-roledescription="retrospectiva"
      aria-label={`Tela ${index + 1} de ${slides.length}`}
    >
      {/* Progress */}
      <div className="absolute inset-x-4 top-4 z-20 flex gap-1.5">
        {slides.map((s, i) => (
          <div key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
            {i < index && <div className="h-full w-full bg-white" />}
            {i === index &&
              (s.final ? (
                <div className="h-full w-full bg-white" />
              ) : (
                <div
                  key={`run-${index}`}
                  className="h-full bg-white"
                  style={{ animation: `wrapped-progress ${SLIDE_SECONDS}s linear forwards`, animationPlayState: paused ? "paused" : "running" }}
                  onAnimationEnd={next}
                />
              ))}
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Fechar retrospectiva"
        className="absolute right-3 top-8 z-20 rounded-full p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
      >
        <X className="h-5 w-5" />
      </button>

      {/* key remounts the slide so its animations replay */}
      <div key={slide.id} className="absolute inset-0 flex flex-col justify-center px-8 pb-10 pt-16">
        {slide.content}
      </div>

      {index === 0 && (
        <p className="pointer-events-none absolute inset-x-0 bottom-5 text-center text-xs font-semibold text-white/60">Toque para avançar</p>
      )}
    </div>
  );
}

export default function Wrapped() {
  const router = useRouter();
  const { user, authToken, showToast } = useApp();
  const { year } = useMemo(() => wrappedSeason(), []);
  const [data, setData] = useState<WrappedData | null>(null);
  const [error, setError] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    if (!authToken) return;
    fetchJson<WrappedData>(`/api/public/wrapped?year=${year}`, { headers: { Authorization: `Bearer ${authToken}` } })
      .then(setData)
      .catch(() => setError(true));
  }, [authToken, year]);

  const download = useCallback(async () => {
    if (!data) return;
    setDownloading(true);
    try {
      const blob = await renderShareCard(data, userAvatarUrl(data.user.id, data.user.avatar).replace("size=64", "size=256"));
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `retrospectiva-unionlab-${data.year}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      showToast("Não foi possível gerar a imagem.", "error");
    } finally {
      setDownloading(false);
    }
  }, [data, showToast]);

  const slides = useMemo(
    () => (data ? buildSlides(data, download, downloading, () => setRunId((n) => n + 1)) : []),
    [data, download, downloading]
  );

  if (!user || !authToken) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-24 text-center">
        <Sparkles className="h-10 w-10 text-fuchsia-400" />
        <h1 className="text-3xl font-extrabold text-white">Sua Retrospectiva {year}</h1>
        <p className="text-sm text-slate-400">Entre com o Discord pra ver o seu ano na Union Lab. Ela é só sua: ninguém mais consegue ver.</p>
        <button onClick={startLogin} className="flex h-11 items-center gap-2 rounded-xl bg-white px-6 text-sm font-extrabold text-black hover:bg-zinc-200">
          <LogIn className="h-4 w-4" />
          Login com Discord
        </button>
      </div>
    );
  }
  if (error) {
    return (
      <div className="mx-auto max-w-md py-24 text-center">
        <p className="text-lg font-bold text-white">Não foi possível montar sua retrospectiva.</p>
        <p className="mt-1 text-sm text-slate-500">Tente novamente em alguns instantes.</p>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="flex flex-col items-center gap-3 py-32 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-fuchsia-400" />
        <p className="text-sm font-semibold text-slate-400">Montando sua retrospectiva…</p>
      </div>
    );
  }

  return (
    <div className="py-2">
      <StoryPlayer key={runId} slides={slides} onClose={() => router.push("/")} />
      <p className="mt-4 text-center text-xs font-medium text-slate-500">Só você consegue ver a sua retrospectiva.</p>
    </div>
  );
}
