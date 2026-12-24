"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Link2, Search, Shuffle, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { GROUPS, defaultAvatar, normalize, thanksAvatar, type ThanksGroup, type ThanksPerson } from "@/lib/thanks";
import { cn } from "@/lib/utils";

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const SPAN = { 1: "", 2: "col-span-2 row-span-2", 3: "col-span-3 row-span-3" } as const;
const n = (v: number) => v.toLocaleString("pt-BR");

function showDefault(el: HTMLImageElement, id: string) {
  const fallback = defaultAvatar(id);
  if (el.src !== fallback) el.src = fallback;
}

function Face({ person, size, className }: { person: ThanksPerson; size: 128 | 256; className?: string }) {
  return (
    <img
      src={thanksAvatar(person, size)}
      alt=""
      loading="lazy"
      decoding="async"
      // Pictures changed after the snapshot stop existing on Discord. The ref catches the ones that failed before hydration.
      ref={(el) => {
        if (el?.complete && !el.naturalWidth) showDefault(el, person.id);
      }}
      onError={(e) => showDefault(e.currentTarget, person.id)}
      className={cn("object-cover", className)}
    />
  );
}

function joinedText(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" });
}

/** Messages per month: one quiet strip, the numbers are read out for screen readers and on hover. */
function YearStrip({ months }: { months: number[] }) {
  const max = Math.max(1, ...months);
  return (
    <div>
      <p className="text-sm font-semibold text-slate-400">Mensagens ao longo do ano</p>
      <ol className="mt-3 flex h-14 items-end gap-1">
        {months.map((v, i) => (
          <li key={i} title={`${MONTHS[i]}: ${n(v)}`} className="flex h-full flex-1 items-end">
            <span className="sr-only">{`${MONTHS[i]}: ${v}`}</span>
            <span aria-hidden className={cn("block w-full rounded-t-[3px]", v ? "bg-indigo-400" : "bg-slate-800")} style={{ height: v ? `${Math.max(8, (v / max) * 100)}%` : 2 }} />
          </li>
        ))}
      </ol>
      <p aria-hidden className="mt-1.5 flex justify-between text-xs text-slate-500">
        <span>Jan</span>
        <span>Dez</span>
      </p>
    </div>
  );
}

function PersonPanel({ person, byId, onOpen, onStep, onClose }: { person: ThanksPerson; byId: Map<string, ThanksPerson>; onOpen: (id: string) => void; onStep: (d: number) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);
  useEffect(() => {
    scroller.current?.scrollTo(0, 0);
  }, [person.id]);

  const { stats } = person;
  const facts = [
    [stats.messages, stats.messages === 1 ? "mensagem" : "mensagens"],
    [stats.days, stats.days === 1 ? "dia de conversa" : "dias de conversa"],
    [stats.votes, stats.votes === 1 ? "vez votando" : "vezes votando"],
    [stats.reps, stats.reps === 1 ? "reputação recebida" : "reputações recebidas"],
  ].filter(([v]) => (v as number) > 0) as [number, string][];
  const friends = person.friends.map((id) => byId.get(id)).filter((p): p is ThanksPerson => !!p);
  const round = "flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur hover:bg-black/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") onStep(1);
        if (e.key === "ArrowLeft") onStep(-1);
      }}
      aria-label={`Resenha de ${person.name}`}
      className="!m-0 !ml-auto h-dvh max-h-none w-full max-w-[480px] border-l border-slate-800 bg-[#0b0b0f] p-0 text-left text-white backdrop:bg-black/70"
    >
      <div ref={scroller} className="h-full overflow-y-auto overscroll-contain">
        <div className="relative h-72 overflow-hidden">
          <Face key={person.id} person={person} size={256} className="h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0f] via-[#0b0b0f]/30 to-transparent" />
          <div className="absolute inset-x-4 top-4 flex justify-between">
            <div className="flex gap-2">
              <button type="button" onClick={() => onStep(-1)} aria-label="Pessoa anterior" className={round}><ArrowLeft className="h-5 w-5" /></button>
              <button type="button" onClick={() => onStep(1)} aria-label="Próxima pessoa" className={round}><ArrowRight className="h-5 w-5" /></button>
            </div>
            <button type="button" onClick={() => ref.current?.close()} aria-label="Fechar" className={round}><X className="h-5 w-5" /></button>
          </div>
          <div className="absolute inset-x-6 bottom-0">
            <p className="text-base font-bold text-indigo-300">{person.title}</p>
            <h2 className="break-words text-3xl font-extrabold leading-tight tracking-tight">{person.name}</h2>
          </div>
        </div>

        <div className="space-y-7 px-6 pb-10 pt-2">
          <p className="text-sm text-slate-400">
            {person.user && <span>@{person.user}</span>}
            {person.joined && <span>{person.user ? " · " : ""}na Union Lab desde {joinedText(person.joined)}</span>}
          </p>
          <div className="space-y-4 text-[17px] leading-relaxed text-slate-100">
            {person.text.split("\n").map((line, i) => <p key={i}>{line}</p>)}
          </div>

          {facts.length > 0 && (
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-slate-800 pt-6">
              {facts.map(([value, label]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="text-sm text-slate-400">{label}</dt>
                  <dd className="text-2xl font-black tabular-nums">{n(value)}</dd>
                </div>
              ))}
            </dl>
          )}
          {stats.messages > 2 && <YearStrip months={person.months} />}

          {friends.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-slate-400">Com quem mais conversou</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {friends.map((f) => (
                  <button key={f.id} type="button" onClick={() => onOpen(f.id)} className="flex max-w-full items-center gap-2 rounded-full border border-slate-700 py-1 pl-1 pr-3 text-sm font-bold hover:border-slate-500 hover:bg-white/[0.05]">
                    <Face person={f} size={128} className="h-7 w-7 rounded-full" />
                    <span className="truncate">{f.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {person.roles.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-slate-400">Cargos no servidor</p>
              <p className="mt-1.5 text-base text-slate-200">{person.roles.join(", ")}</p>
            </div>
          )}

          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(`${window.location.origin}/agradecimentos?u=${person.id}`).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); })}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white text-sm font-extrabold text-black hover:bg-zinc-200"
          >
            {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
            {copied ? "Link copiado" : "Copiar link desta resenha"}
          </button>
        </div>
      </div>
    </dialog>
  );
}

export default function ThanksWall({ people, initialId }: { people: ThanksPerson[]; initialId: string | null }) {
  const { user } = useApp();
  const [openId, setOpenId] = useState<string | null>(initialId);
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState<ThanksGroup | null>(null);
  const byId = useMemo(() => new Map(people.map((p) => [p.id, p])), [people]);

  const shown = useMemo(() => {
    const q = normalize(search.trim());
    return people.filter((p) => (!group || p.group === group) && (!q || normalize(`${p.name} ${p.user ?? ""}`).includes(q) || p.id === search.trim()));
  }, [people, search, group]);

  const open = (id: string | null) => {
    setOpenId(id);
    window.history.replaceState(null, "", id ? `/agradecimentos?u=${id}` : "/agradecimentos");
  };
  const step = (d: number) => {
    const list = shown.some((p) => p.id === openId) ? shown : people;
    const i = list.findIndex((p) => p.id === openId);
    open(list[(i + d + list.length) % list.length].id);
  };

  const current = openId ? byId.get(openId) : undefined;
  const me = user ? byId.get(user.id) : undefined;
  // Few results: every tile the same size, so the wall doesn't look broken.
  const mosaic = shown.length > 40;

  return (
    <div className="space-y-8">
      <div className="max-w-3xl pt-2">
        <h1 className="text-5xl font-extrabold leading-[0.95] tracking-tight text-white sm:text-7xl">Obrigado, 2026.</h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-300">
          {people.length} pessoas passaram pela Union Lab este ano e deixaram alguma coisa aqui: uma resposta, um bot, um voto, uma piada. Toque em um rosto para ler a resenha de cada uma.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {me && (
            <button type="button" onClick={() => open(me.id)} className="flex h-11 items-center gap-2.5 rounded-xl bg-white pl-1.5 pr-4 text-sm font-extrabold text-black hover:bg-zinc-200">
              <Face person={me} size={128} className="h-8 w-8 rounded-lg" />
              Ler a minha
            </button>
          )}
          <button type="button" onClick={() => open(people[Math.floor(Math.random() * people.length)].id)} className="flex h-11 items-center gap-2 rounded-xl border border-slate-700 px-4 text-sm font-bold text-slate-100 hover:border-slate-500">
            <Shuffle className="h-4 w-4" />
            Conhecer alguém
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Filtrar o mural" className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          {[{ id: null, label: "Todo mundo" }, ...GROUPS].map((g) => (
            <button
              key={g.label}
              type="button"
              aria-pressed={group === g.id}
              onClick={() => setGroup(g.id)}
              className={cn("h-10 shrink-0 rounded-full border px-4 text-sm font-bold", group === g.id ? "border-white bg-white text-black" : "border-slate-800 text-slate-300 hover:border-slate-600 hover:text-white")}
            >
              {g.label}
            </button>
          ))}
        </div>
        <div className="relative lg:w-72 lg:shrink-0">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Procurar pelo nome"
            aria-label="Procurar pelo nome"
            className="h-11 w-full rounded-xl border border-slate-800 bg-zinc-950/70 pl-10 pr-3 text-base text-white placeholder:text-slate-500 focus:border-slate-500 focus:outline-none"
          />
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-800 px-6 py-16 text-center text-base text-slate-400">Ninguém com esse nome no mural. Tente o @ do Discord.</p>
      ) : (
        <ul className="grid grid-flow-dense grid-cols-6 gap-1 sm:grid-cols-10 sm:gap-1.5 lg:grid-cols-[repeat(16,minmax(0,1fr))]">
          {shown.map((p) => {
            const size = mosaic ? p.size : 2;
            return (
              <li key={p.id} className={cn("aspect-square", SPAN[size])}>
                <button
                  type="button"
                  onClick={() => open(p.id)}
                  aria-label={`Ler a resenha de ${p.name}`}
                  className="group relative block h-full w-full overflow-hidden rounded-lg bg-zinc-900 outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                >
                  <Face person={p} size={size === 3 ? 256 : 128} className="h-full w-full transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none" />
                  {size > 1 && (
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-2 pb-1.5 pt-6 text-left">
                      <span className={cn("block truncate font-extrabold text-white", size === 3 ? "text-base" : "text-[13px]")}>{p.name}</span>
                      {size === 3 && <span className="hidden truncate text-sm text-slate-200 sm:block">{p.title}</span>}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {current && <PersonPanel person={current} byId={byId} onOpen={open} onStep={step} onClose={() => open(null)} />}
    </div>
  );
}
