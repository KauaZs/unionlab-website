"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Flag, Loader2, Lock, Plus, Undo2, X } from "lucide-react";
import SeasonMedal from "@/components/seasons/SeasonMedal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApp } from "@/context/AppContext";
import { startLogin } from "@/lib/api";
import { EMBLEMS, formatDate, seasonTitle, timeLeft, votesText, type Season, type SeasonLook, type SeasonsPanel } from "@/lib/seasons";
import { cn } from "@/lib/utils";

type Change = (method: "PUT" | "POST", path: string, body: object, done: string) => Promise<boolean>;

const card = "rounded-3xl border border-slate-800 bg-zinc-950/70 p-5 sm:p-7";

async function request(method: string, path: string, body?: object): Promise<SeasonsPanel> {
  const res = await fetch(`/api/admin/seasons${path}`, {
    method,
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || "Não foi possível falar com o servidor.");
  return data;
}

/** For <input type="datetime-local">, in the browser's time zone. */
function toLocalInput(iso: string | null) {
  if (!iso) return "";
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-slate-200">{label}</span>
      <span className="mt-1.5 block">{children}</span>
      {hint && <span className="mt-1 block text-sm text-slate-500">{hint}</span>}
    </label>
  );
}

/** Name, phrase and symbol, with the medal changing as you pick. */
function LookFields({ id, look, limits, onChange }: { id: number; look: SeasonLook; limits: SeasonsPanel["limits"]; onChange: (look: SeasonLook) => void }) {
  return (
    <div className="flex flex-col gap-6 sm:flex-row">
      <SeasonMedal emblem={look.emblem} number={id} className="mx-auto h-32 sm:mx-0" />
      <div className="min-w-0 flex-1 space-y-4">
        <Field label="Nome (opcional)">
          <Input value={look.name} maxLength={limits.name} placeholder="Ex.: Era do Gelo" onChange={(e) => onChange({ ...look, name: e.target.value })} />
        </Field>
        <Field label="Frase (opcional)">
          <Input value={look.tagline} maxLength={limits.tagline} placeholder="Uma frase curta que aparece no mural" onChange={(e) => onChange({ ...look, tagline: e.target.value })} />
        </Field>
        <fieldset>
          <legend className="text-sm font-bold text-slate-200">Símbolo</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {Object.entries(EMBLEMS).map(([key, { icon: Icon, label, color }]) => (
              <button
                key={key}
                type="button"
                title={label}
                aria-label={label}
                aria-pressed={look.emblem === key}
                onClick={() => onChange({ ...look, emblem: key })}
                className={cn("flex h-11 w-11 items-center justify-center rounded-xl border-2", look.emblem === key ? "bg-white/10" : "border-slate-800 hover:border-slate-600")}
                style={look.emblem === key ? { borderColor: color } : undefined}
              >
                <Icon className="h-5 w-5" style={{ color }} />
              </button>
            ))}
          </div>
        </fieldset>
      </div>
    </div>
  );
}

const lookOf = ({ name, tagline, emblem }: SeasonLook): SeasonLook => ({ name, tagline, emblem });

function SeasonForm({ season, limits, change }: { season: Season; limits: SeasonsPanel["limits"]; change: Change }) {
  const [look, setLook] = useState(lookOf(season));
  const [endsAt, setEndsAt] = useState(toLocalInput(season.endsAt));
  const [saving, setSaving] = useState(false);
  const open = !season.endedAt;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await change("PUT", `/${season.id}`, { ...look, ...(open ? { endsAt: endsAt ? new Date(endsAt).toISOString() : null } : {}) }, "Temporada salva.");
    setSaving(false);
  };

  return (
    <form onSubmit={save} className="space-y-5">
      <LookFields id={season.id} look={look} limits={limits} onChange={setLook} />
      {open && (
        <Field label="Encerrar sozinha em" hint="Deixe vazio para encerrar só quando você quiser.">
          <span className="flex gap-2">
            <Input type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} className="max-w-xs [color-scheme:dark]" />
            {endsAt && <Button type="button" variant="outline" onClick={() => setEndsAt("")}>Tirar data</Button>}
          </span>
        </Field>
      )}
      <Button type="submit" variant="premium" disabled={saving}>Salvar</Button>
    </form>
  );
}

function NextForm({ panel, change }: { panel: SeasonsPanel; change: Change }) {
  const [look, setLook] = useState<SeasonLook>(panel.next ? lookOf(panel.next) : { name: "", tagline: "", emblem: "star" });
  const [days, setDays] = useState(panel.next?.durationDays ? String(panel.next.durationDays) : "");
  const [saving, setSaving] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await change("PUT", "/next", { ...look, durationDays: days ? Number(days) : null }, "Próxima temporada preparada.");
    setSaving(false);
  };

  return (
    <form onSubmit={save} className="space-y-5">
      <LookFields id={panel.current.id + 1} look={look} limits={panel.limits} onChange={setLook} />
      <Field label="Duração em dias" hint="Deixe vazio para não ter data de encerramento.">
        <Input type="number" min={panel.limits.minDays} max={panel.limits.maxDays} value={days} placeholder="Ex.: 90" onChange={(e) => setDays(e.target.value)} className="max-w-[10rem]" />
      </Field>
      <Button type="submit" variant="premium" disabled={saving}>Salvar</Button>
    </form>
  );
}

/** Ranking of the seasons from before the system, by bot ID. */
function ManualRanking({ season, change }: { season: Season; change: Change }) {
  const [rows, setRows] = useState(() => (season.results?.bots ?? []).map((b) => ({ id: b.id ?? "", votes: b.votes === null ? "" : String(b.votes) })));
  const [saving, setSaving] = useState(false);
  const update = (i: number, patch: Partial<(typeof rows)[number]>) => setRows(rows.map((row, j) => (i === j ? { ...row, ...patch } : row)));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await change("PUT", `/${season.id}/bots`, { bots: rows.map((row) => ({ id: row.id.trim(), votes: row.votes === "" ? null : Number(row.votes) })) }, "Ranking salvo.");
    setSaving(false);
  };

  return (
    <form onSubmit={save} className="mt-6 space-y-3 border-t border-slate-800 pt-5">
      <div>
        <h4 className="text-sm font-bold text-slate-200">Ranking de bots</h4>
        <p className="text-sm text-slate-500">Essa temporada é de antes do sistema. Preencha em ordem, do campeão para baixo. Os votos são opcionais.</p>
      </div>
      {rows.map((row, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-6 shrink-0 text-center font-black text-slate-400">{i + 1}</span>
          <Input value={row.id} inputMode="numeric" placeholder="ID do bot" aria-label={`ID do bot em ${i + 1}º`} onChange={(e) => update(i, { id: e.target.value })} />
          <Input value={row.votes} type="number" min={0} placeholder="Votos" aria-label={`Votos do ${i + 1}º`} onChange={(e) => update(i, { votes: e.target.value })} className="w-28 shrink-0" />
          <button type="button" aria-label={`Tirar ${i + 1}º`} onClick={() => setRows(rows.filter((_, j) => j !== i))} className="p-2 text-slate-500 hover:text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
      <div className="flex gap-2">
        {rows.length < 10 && (
          <Button type="button" variant="outline" onClick={() => setRows([...rows, { id: "", votes: "" }])}>
            <Plus className="mr-1.5 h-4 w-4" />
            Adicionar bot
          </Button>
        )}
        <Button type="submit" variant="premium" disabled={saving}>Salvar ranking</Button>
      </div>
    </form>
  );
}

/** Asks for confirmation, showing what will happen. */
function CloseSeason({ panel, change }: { panel: SeasonsPanel; change: Change }) {
  const { current, next } = panel;
  const [asking, setAsking] = useState(false);
  const [announce, setAnnounce] = useState(true);
  const [closing, setClosing] = useState(false);
  const champion = current.results?.bots[0];

  const close = async () => {
    setClosing(true);
    if (await change("POST", `/${current.id}/close`, { announce }, "Temporada encerrada! A próxima já começou.")) setAsking(false);
    setClosing(false);
  };

  return (
    <section className="rounded-3xl border border-red-500/30 bg-red-500/[0.05] p-5 sm:p-7">
      <h2 className="text-xl font-extrabold text-white">Encerrar a Temporada {current.id}</h2>
      <p className="mt-1 text-base text-slate-300">O ranking vai para o mural, os votos voltam a zero e a Temporada {current.id + 1} começa na hora.</p>
      {!asking ? (
        <Button onClick={() => setAsking(true)} variant="destructive" className="mt-5 gap-2">
          <Flag className="h-4 w-4" />
          Encerrar temporada
        </Button>
      ) : (
        <div className="mt-5 space-y-4 rounded-2xl border border-red-500/30 bg-black/40 p-5">
          <ul className="space-y-1.5 text-base text-slate-200">
            <li>Campeão: <b className="text-white">{champion ? `${champion.username} (${votesText(champion.votes)})` : "ninguém recebeu votos"}</b></li>
            <li>Começa: <b className="text-white">{seasonTitle({ id: current.id + 1, name: next?.name ?? "" })}</b>{!next && " (você ainda não preparou nome e símbolo)"}</li>
          </ul>
          <label className="flex items-center gap-2.5 text-base text-slate-200">
            <input type="checkbox" checked={announce} onChange={(e) => setAnnounce(e.target.checked)} className="h-4 w-4 accent-white" />
            Anunciar no canal de eventos do Discord
          </label>
          <div className="flex gap-2">
            <Button onClick={close} disabled={closing} variant="destructive">{closing ? "Encerrando…" : "Sim, encerrar"}</Button>
            <Button onClick={() => setAsking(false)} disabled={closing} variant="outline">Voltar</Button>
          </div>
        </div>
      )}
    </section>
  );
}

function UndoClose({ panel, change }: { panel: SeasonsPanel; change: Change }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const { current } = panel;
  const undo = async () => {
    setBusy(true);
    if (await change("POST", `/${current.id}/undo`, {}, `Temporada ${current.id - 1} reaberta.`)) setAsking(false);
    setBusy(false);
  };
  return (
    <section className={card}>
      <h2 className="text-xl font-extrabold text-white">Encerrou sem querer?</h2>
      <p className="mt-1 text-base text-slate-400">
        Dá pra reabrir a Temporada {current.id - 1}. Os votos dados desde então passam a contar nela. O anúncio já enviado no Discord não é apagado.
      </p>
      <div className="mt-4 flex gap-2">
        {asking ? (
          <>
            <Button onClick={undo} disabled={busy} variant="destructive">Sim, reabrir</Button>
            <Button onClick={() => setAsking(false)} disabled={busy} variant="outline">Voltar</Button>
          </>
        ) : (
          <Button onClick={() => setAsking(true)} variant="outline" className="gap-2">
            <Undo2 className="h-4 w-4" />
            Reabrir Temporada {current.id - 1}
          </Button>
        )}
      </div>
    </section>
  );
}

export default function SeasonsAdmin() {
  const { user, authToken, showToast } = useApp();
  const [panel, setPanel] = useState<SeasonsPanel | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authToken) return;
    request("GET", "")
      .then(setPanel)
      .catch((err: Error) => setError(err.message));
  }, [authToken]);

  const change: Change = async (method, path, body, done) => {
    try {
      setPanel(await request(method, path, body));
      showToast(done, "success");
      return true;
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Algo deu errado.", "error");
      return false;
    }
  };

  if (!panel) {
    return (
      <div className="mx-auto flex min-h-[400px] max-w-md flex-col items-center justify-center gap-4 text-center">
        {error || !user ? (
          <>
            <Lock className="h-10 w-10 text-slate-600" />
            <h1 className="text-xl font-extrabold text-white">Área da administração</h1>
            <p className="text-base text-slate-400">{error ?? "Entre com a sua conta do Discord para continuar."}</p>
            {!user && !error && <Button onClick={startLogin} variant="premium">Entrar com o Discord</Button>}
          </>
        ) : (
          <Loader2 className="h-10 w-10 animate-spin text-slate-600" />
        )}
      </div>
    );
  }

  const { current } = panel;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href="/temporadas" className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-400 hover:text-white">
          <ArrowLeft className="h-4 w-4" />
          Ver mural
        </Link>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white">Gerenciar temporadas</h1>
        <p className="mt-1 text-base text-slate-400">
          Temporada {current.id} aberta desde {formatDate(current.startedAt)}, com {votesText(current.results?.totalVotes ?? 0)}
          {current.endsAt ? ` e ${timeLeft(current.endsAt)}` : ""}.
        </p>
      </div>

      <section className={card}>
        <h2 className="mb-5 text-xl font-extrabold text-white">Temporada atual</h2>
        <SeasonForm key={current.id} season={current} limits={panel.limits} change={change} />
      </section>

      <section className={card}>
        <h2 className="text-xl font-extrabold text-white">Próxima temporada</h2>
        <p className="mb-5 mt-1 text-base text-slate-400">Deixe pronta: ela começa assim que a atual for encerrada.</p>
        <NextForm key={current.id} panel={panel} change={change} />
      </section>

      <CloseSeason key={`close-${current.id}`} panel={panel} change={change} />
      {panel.canUndo && <UndoClose key={`undo-${current.id}`} panel={panel} change={change} />}

      {panel.past.length > 0 && (
        <section className={card}>
          <h2 className="mb-4 text-xl font-extrabold text-white">Temporadas passadas</h2>
          <div className="space-y-2">
            {panel.past.map((season) => (
              <details key={season.id} className="rounded-2xl border border-slate-800 open:bg-black/30">
                <summary className="flex cursor-pointer items-center gap-4 p-4">
                  <SeasonMedal emblem={season.emblem} number={season.id} className="h-12" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-base font-bold text-white">{seasonTitle(season)}</span>
                    <span className="block text-sm text-slate-400">
                      {formatDate(season.startedAt)} a {formatDate(season.endedAt!)} · {season.results?.bots[0]?.username ?? "sem campeão"}
                    </span>
                  </span>
                  <span className="text-sm font-bold text-slate-400">Editar</span>
                </summary>
                <div className="p-4 pt-2">
                  <SeasonForm season={season} limits={panel.limits} change={change} />
                  {season.manual && <ManualRanking season={season} change={change} />}
                </div>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
