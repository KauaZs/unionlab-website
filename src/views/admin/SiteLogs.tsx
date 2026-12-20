"use client";

import { Fragment, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, Loader2, Lock, RefreshCw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/AppContext";
import { startLogin } from "@/lib/api";
import { SEASON_ADMINS } from "@/lib/site";
import { cn } from "@/lib/utils";

interface Log {
  id: string;
  at: string;
  kind: "request" | "event";
  category: string;
  action: string;
  method?: string;
  route?: string;
  url?: string;
  status?: number;
  ms?: number;
  userId: string | null;
  username: string | null;
  ip: string | null;
  target: string | null;
  detail?: unknown;
  error: string | null;
}

interface Summary {
  total: number;
  errors: number;
  users: number;
  categories: { category: string; n: number }[];
  hours: { at: string; n: number }[];
  top: { userId: string; username: string | null; n: number }[];
}

interface Filters {
  category: string;
  q: string;
  user: string;
  errors: boolean;
}

const card = "rounded-3xl border border-slate-800 bg-zinc-950/70 p-5";
const BAR = "#818cf8";
const AUTO_EVERY = 10_000;

const time = (iso: string) => new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
const day = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
const hour = (iso: string) => new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
const n = (v: number) => v.toLocaleString("pt-BR");

async function get<T>(path: string): Promise<T> {
  const res = await fetch(path, { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || "Não foi possível falar com o servidor.");
  return data;
}

const failed = (l: Log) => (l.status ?? 0) >= 400 || !!l.error;

/** Where the id in the route leads, when it's a page of the site. */
function targetHref(l: Log) {
  if (!l.target) return null;
  const r = l.route ?? "";
  if (r.startsWith("/api/public/bots/") || r.startsWith("/api/botlist") || l.category === "webhook") return `/bot/${l.target}`;
  if (r.startsWith("/api/public/projects/")) return `/projects/${l.target}`;
  if (r.startsWith("/api/public/codes/")) return `/codes/${l.target}`;
  if (r.startsWith("/api/public/users/")) return `/user/${l.target}`;
  if (r.startsWith("/api/admin/seasons/")) return `/temporadas?t=${l.target}`;
  return null;
}

function StatusPill({ log }: { log: Log }) {
  if (log.kind === "event") {
    return <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-bold", log.error ? "bg-red-500/15 text-red-300" : "bg-slate-800 text-slate-300")}>{log.error ? "falhou" : "evento"}</span>;
  }
  const s = log.status ?? 0;
  const color = s >= 500 ? "bg-red-500/15 text-red-300" : s >= 400 ? "bg-amber-500/15 text-amber-300" : "bg-emerald-500/15 text-emerald-300";
  return <span className={cn("rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums", color)}>{s}</span>;
}

/** Actions per hour in the last day: one series, one color; numbers on hover, focus or in the table. */
function HourChart({ hours }: { hours: Summary["hours"] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(1, ...hours.map((h) => h.n));
  const shown = active === null ? null : hours[active];
  return (
    <div>
      <div className="mb-2 flex h-6 items-baseline gap-2 text-sm" aria-live="polite">
        {shown ? (
          <>
            <b className="text-base font-black tabular-nums text-white">{n(shown.n)} {shown.n === 1 ? "ação" : "ações"}</b>
            <span className="text-slate-400">das {hour(shown.at)} às {hour(new Date(new Date(shown.at).getTime() + 3_600_000).toISOString())}</span>
          </>
        ) : (
          <span className="text-slate-500">Ações por hora. Passe o mouse numa barra.</span>
        )}
      </div>
      <div className="relative">
        <span className="absolute -top-2 right-0 text-xs tabular-nums text-slate-500">{max}</span>
        <div className="absolute inset-x-0 top-0 border-t border-dashed border-slate-800" aria-hidden />
        <div className="flex h-28 items-end gap-[2px] border-b border-slate-700" role="list" aria-label="Ações por hora nas últimas 24 horas" onMouseLeave={() => setActive(null)}>
          {hours.map((h, i) => (
            <button
              key={h.at}
              type="button"
              role="listitem"
              aria-label={`${hour(h.at)}: ${h.n} ações`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              className="group flex h-full flex-1 items-end outline-none"
            >
              <span
                className={cn("block w-full rounded-t-[4px] transition-opacity group-focus-visible:ring-2 group-focus-visible:ring-white", active !== null && active !== i ? "opacity-50" : "opacity-100")}
                style={{ height: h.n ? `${Math.max(3, (h.n / max) * 100)}%` : 2, background: h.n ? BAR : "#334155" }}
              />
            </button>
          ))}
        </div>
        <div className="mt-1.5 flex justify-between text-xs text-slate-500">
          <span>{hour(hours[0].at)}</span>
          <span>agora</span>
        </div>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-semibold text-slate-400 hover:text-white">Ver em tabela</summary>
        <table className="mt-2 w-full text-left">
          <thead className="text-slate-500">
            <tr>
              <th className="py-1 font-semibold">Hora</th>
              <th className="py-1 text-right font-semibold">Ações</th>
            </tr>
          </thead>
          <tbody className="tabular-nums text-slate-200">
            {[...hours].reverse().map((h) => (
              <tr key={h.at} className="border-t border-slate-900">
                <td className="py-1">{hour(h.at)}</td>
                <td className="py-1 text-right">{h.n}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

function Row({ log, open, onToggle, onUser }: { log: Log; open: boolean; onToggle: () => void; onUser: (id: string) => void }) {
  const href = targetHref(log);
  return (
    <>
      <tr className={cn("border-t border-slate-900 align-top", failed(log) && "bg-red-500/[0.03]", open && "bg-white/[0.03]")}>
        <td className="whitespace-nowrap py-2.5 pl-4 pr-2 text-xs tabular-nums text-slate-400">
          <span className="block text-slate-200">{time(log.at)}</span>
          {day(log.at)}
        </td>
        <td className="hidden py-2.5 pr-3 sm:table-cell">
          <Who log={log} onUser={onUser} />
        </td>
        <td className="break-words py-2.5 pr-3">
          {/* Phones: who goes above what, the table has no room for both. */}
          <span className="block sm:hidden">
            <Who log={log} onUser={onUser} />
          </span>
          <span className="text-sm text-slate-200">{log.action}</span>
          {href ? (
            <Link href={href} className="ml-1.5 font-mono text-xs text-slate-500 hover:text-white">{log.target}</Link>
          ) : log.target ? (
            <span className="ml-1.5 font-mono text-xs text-slate-500">{log.target}</span>
          ) : null}
          {log.error && <span className="mt-0.5 block text-xs text-red-300">{log.error}</span>}
        </td>
        <td className="hidden py-2.5 pr-3 sm:table-cell">
          <span className="rounded-md border border-slate-800 px-1.5 py-0.5 text-[11px] font-bold text-slate-400">{log.category}</span>
        </td>
        <td className="whitespace-nowrap py-2.5 pr-2 text-right">
          <StatusPill log={log} />
          {log.ms !== undefined && <span className="ml-2 hidden text-xs tabular-nums text-slate-500 md:inline">{log.ms} ms</span>}
        </td>
        <td className="py-2 pr-3 text-right">
          <button type="button" onClick={onToggle} aria-expanded={open} aria-label="Ver detalhes" className="rounded-lg p-1 text-slate-500 hover:bg-white/[0.06] hover:text-white">
            <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
          </button>
        </td>
      </tr>
      {open && (
        <tr className="bg-white/[0.03]">
          <td colSpan={6} className="px-4 pb-4">
            <dl className="grid gap-x-6 gap-y-1 text-xs sm:grid-cols-2">
              {log.method && <Info label="Pedido" value={`${log.method} ${log.url ?? log.route}`} mono />}
              {log.userId && <Info label="ID da pessoa" value={log.userId} mono />}
              {log.ip && <Info label="IP" value={log.ip} mono />}
              <Info label="Quando" value={new Date(log.at).toLocaleString("pt-BR")} />
            </dl>
            {log.detail !== undefined && log.detail !== null && (
              <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap break-all rounded-xl border border-slate-800 bg-black/50 p-3 font-mono text-xs leading-5 text-slate-300">
                {typeof log.detail === "string" ? log.detail : JSON.stringify(log.detail, null, 2)}
              </pre>
            )}
          </td>
        </tr>
      )}
    </>
  );
}

function Who({ log, onUser }: { log: Log; onUser: (id: string) => void }) {
  return log.userId ? (
    <button type="button" onClick={() => onUser(log.userId!)} className="block max-w-full truncate text-left text-sm font-bold text-slate-100 hover:text-indigo-300" title="Ver só esta pessoa">
      {log.username ?? log.userId}
    </button>
  ) : (
    <span className="text-sm text-slate-500">Visitante</span>
  );
}

function Info({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex min-w-0 gap-2 py-0.5">
      <dt className="shrink-0 text-slate-500">{label}</dt>
      <dd className={cn("min-w-0 break-all text-slate-200", mono && "font-mono")}>{value}</dd>
    </div>
  );
}

export default function SiteLogs() {
  const { user } = useApp();
  const isAdmin = !!user && SEASON_ADMINS.includes(user.id);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [logs, setLogs] = useState<Log[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>({ category: "", q: "", user: "", errors: false });
  const [typed, setTyped] = useState("");
  const [auto, setAuto] = useState(true);
  const [open, setOpen] = useState<string | null>(null);
  const [fresh, setFresh] = useState(0);

  const query = useCallback(
    (before?: string) => {
      const p = new URLSearchParams();
      if (filters.category) p.set("category", filters.category);
      if (filters.q) p.set("q", filters.q);
      if (filters.user) p.set("user", filters.user);
      if (filters.errors) p.set("errors", "1");
      if (before) p.set("before", before);
      return `/api/admin/logs?${p}`;
    },
    [filters]
  );

  const fetchAll = useCallback(
    () => Promise.all([get<{ logs: Log[]; next: string | null }>(query()), get<Summary>("/api/admin/logs/summary")]),
    [query]
  );

  /** reset: new filters, start over. Otherwise (live mode) only puts the new rows on top. */
  const apply = useCallback((reset: boolean) => {
    return ([list, sum]: [{ logs: Log[]; next: string | null }, Summary]) => {
      if (reset) {
        setLogs(list.logs);
        setNext(list.next);
        setFresh(0);
      } else {
        setLogs((prev) => {
          const known = new Set(prev.map((l) => l.id));
          const added = list.logs.filter((l) => !known.has(l.id));
          setFresh(added.length);
          return [...added, ...prev];
        });
      }
      setSummary(sum);
      setError(null);
      setLoading(false);
    };
  }, []);
  const fail = useCallback((err: Error) => {
    setError(err.message);
    setLoading(false);
  }, []);
  const refresh = () => fetchAll().then(apply(false)).catch(fail);

  // New filters start from scratch.
  useEffect(() => {
    if (isAdmin) fetchAll().then(apply(true)).catch(fail);
  }, [isAdmin, fetchAll, apply, fail]);

  useEffect(() => {
    if (!isAdmin || !auto) return;
    const timer = setInterval(() => {
      if (!document.hidden) fetchAll().then(apply(false)).catch(fail);
    }, AUTO_EVERY);
    return () => clearInterval(timer);
  }, [isAdmin, auto, fetchAll, apply, fail]);

  // Search waits for the typing to stop.
  useEffect(() => {
    const t = setTimeout(() => {
      if (typed.trim() === filters.q) return;
      setLoading(true);
      setFilters((f) => ({ ...f, q: typed.trim() }));
    }, 400);
    return () => clearTimeout(t);
  }, [typed, filters.q]);

  const loadMore = async () => {
    if (!next) return;
    setMore(true);
    try {
      const page = await get<{ logs: Log[]; next: string | null }>(query(next));
      setLogs((prev) => [...prev, ...page.logs.filter((l) => !prev.some((p) => p.id === l.id))]);
      setNext(page.next);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setMore(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="mx-auto flex min-h-[400px] max-w-md flex-col items-center justify-center gap-4 text-center">
        <Lock className="h-10 w-10 text-slate-600" />
        <h1 className="text-xl font-extrabold text-white">Área da administração</h1>
        <p className="text-base text-slate-400">{user ? "Sua conta não tem acesso a esta área." : "Entre com a conta do Discord da administração."}</p>
        {!user && <Button onClick={startLogin} variant="premium">Entrar com o Discord</Button>}
      </div>
    );
  }

  const setFilter = (patch: Partial<Filters>) => {
    setLoading(true);
    setFilters((f) => ({ ...f, ...patch }));
  };
  const userName = filters.user ? logs.find((l) => l.userId === filters.user)?.username ?? summary?.top.find((t) => t.userId === filters.user)?.username ?? filters.user : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Logs do site</h1>
          <p className="mt-1 text-base text-slate-400">O que as pessoas fizeram no site nos últimos 30 dias. Leituras de página não entram; erros entram sempre.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={auto}
            onClick={() => setAuto((a) => !a)}
            className="flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white"
          >
            <span className={cn("relative h-5 w-9 rounded-full transition-colors", auto ? "bg-emerald-500" : "bg-slate-700")}>
              <span className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all", auto ? "left-[18px]" : "left-0.5")} />
            </span>
            Ao vivo
          </button>
          <Button onClick={refresh} variant="outline" className="h-9 gap-2" aria-label="Atualizar agora">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Last 24 hours */}
      {summary && (
        <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr_1fr]">
          <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
            {[
              ["Ações em 24 h", summary.total],
              ["Erros em 24 h", summary.errors],
              ["Pessoas ativas", summary.users],
            ].map(([label, value]) => (
              <div key={label as string} className={cn(card, "py-4")}>
                <p className="text-xs font-semibold text-slate-400">{label}</p>
                <p className={cn("mt-1 text-2xl font-black tabular-nums", label === "Erros em 24 h" && (value as number) > 0 ? "text-red-300" : "text-white")}>{n(value as number)}</p>
              </div>
            ))}
          </div>
          <section className={card}>
            <HourChart hours={summary.hours} />
          </section>
          <section className={card}>
            <h2 className="mb-2 text-sm font-bold text-slate-300">Quem mais fez coisas (24 h)</h2>
            {summary.top.length === 0 ? (
              <p className="text-sm text-slate-500">Ninguém logado fez nada ainda.</p>
            ) : (
              <ol className="space-y-0.5">
                {summary.top.map((t, i) => (
                  <li key={t.userId}>
                    <button type="button" onClick={() => setFilter({ user: t.userId })} className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-white/[0.04]">
                      <span className="w-4 text-sm font-black text-slate-500">{i + 1}</span>
                      <span className="min-w-0 flex-1 truncate text-sm font-bold text-slate-100">{t.username ?? t.userId}</span>
                      <span className="text-sm tabular-nums text-slate-400">{n(t.n)}</span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      )}

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder="Procurar por nome, ID, IP, bot ou ação"
              aria-label="Procurar nos logs"
              className="h-11 w-full rounded-xl border border-slate-800 bg-zinc-950/70 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-slate-600 focus:outline-none"
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-300">
            <input type="checkbox" checked={filters.errors} onChange={(e) => setFilter({ errors: e.target.checked })} className="h-4 w-4 accent-red-500" />
            Só erros
          </label>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setFilter({ category: "" })}
            className={cn("rounded-full border px-3 py-1 text-xs font-bold", !filters.category ? "border-white bg-white text-black" : "border-slate-800 text-slate-400 hover:text-white")}
          >
            Tudo
          </button>
          {summary?.categories.map((c) => (
            <button
              key={c.category}
              type="button"
              onClick={() => setFilter({ category: filters.category === c.category ? "" : c.category })}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-bold",
                filters.category === c.category ? "border-white bg-white text-black" : "border-slate-800 text-slate-400 hover:text-white"
              )}
            >
              {c.category} <span className="tabular-nums opacity-60">{n(c.n)}</span>
            </button>
          ))}
          {userName && (
            <button type="button" onClick={() => setFilter({ user: "" })} className="flex items-center gap-1 rounded-full border border-indigo-400/40 bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-200">
              Só {userName}
              <X className="h-3.5 w-3.5" aria-label="Tirar filtro" />
            </button>
          )}
        </div>
      </div>

      {/* List */}
      <section className="overflow-hidden rounded-3xl border border-slate-800 bg-zinc-950/70">
        {error && <p className="border-b border-slate-800 px-4 py-3 text-sm text-red-300">{error}</p>}
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-slate-600" />
          </div>
        ) : logs.length === 0 ? (
          <p className="px-6 py-16 text-center text-base text-slate-400">Nada por aqui com esses filtros.</p>
        ) : (
          <div>
            {fresh > 0 && <p className="px-4 pt-3 text-xs font-semibold text-emerald-300">{fresh === 1 ? "1 novo registro" : `${fresh} novos registros`}</p>}
            <table className="w-full table-fixed text-left">
              <thead className="text-xs text-slate-500">
                <tr>
                  <th className="w-[84px] py-2.5 pl-4 pr-2 font-semibold">Quando</th>
                  <th className="hidden w-[150px] py-2.5 pr-3 font-semibold sm:table-cell">Quem</th>
                  <th className="py-2.5 pr-3 font-semibold"><span className="sm:hidden">Quem e o quê</span><span className="hidden sm:inline">O quê</span></th>
                  <th className="hidden w-[120px] py-2.5 pr-3 font-semibold sm:table-cell">Área</th>
                  <th className="w-[64px] py-2.5 pr-2 text-right font-semibold md:w-[120px]">Resultado</th>
                  <th className="w-9" />
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <Fragment key={log.id}>
                    <Row log={log} open={open === log.id} onToggle={() => setOpen((o) => (o === log.id ? null : log.id))} onUser={(id) => setFilter({ user: id })} />
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {next && !loading && (
          <div className="border-t border-slate-800 p-3 text-center">
            <Button onClick={loadMore} disabled={more} variant="outline" className="h-9">
              {more ? <Loader2 className="h-4 w-4 animate-spin" /> : "Carregar mais"}
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
