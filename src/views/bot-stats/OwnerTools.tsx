"use client";

import { useEffect, useState } from "react";
import { Check, CheckCircle2, Copy, Eye, EyeOff, Loader2, RefreshCw, Send, Trash2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/AppContext";
import { SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

const card = "rounded-3xl border border-slate-800 bg-zinc-950/70 p-5 sm:p-6";

function CopyButton({ text, label = "Copiar" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        });
      }}
      className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/[0.06]"
    >
      {done ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
      {done ? "Copiado" : label}
    </button>
  );
}

function CodeLine({ label, code }: { label: string; code: string }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">{label}</p>
      <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-black/40 p-2 pl-3">
        <code className="min-w-0 flex-1 truncate font-mono text-xs text-slate-300">{code}</code>
        <CopyButton text={code} />
      </div>
    </div>
  );
}

/** Badge preview and the snippets to paste it. */
export function BadgeSection({ id, name }: { id: string; name: string }) {
  const page = `${SITE_URL}/bot/${id}`;
  const img = `${SITE_URL}/bot/${id}/selo.svg`;
  return (
    <section className={card}>
      <h2 className="text-lg font-extrabold text-white">Selo para divulgar</h2>
      <p className="mb-4 text-sm text-slate-400">Coloque no GitHub, no site ou no comando de ajuda do bot. Os votos e a posição se atualizam sozinhos, e quem clica cai na página do bot.</p>
      <div className="mb-4 flex min-h-16 items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-black/30 p-4">
        {/* Same file the snippets point to, through this site. */}
        <img src={`/bot/${id}/selo.svg`} alt={`Selo de votos de ${name}`} height={22} />
      </div>
      <div className="space-y-3">
        <CodeLine label="Markdown (GitHub, top.gg)" code={`[![Votos na Union Lab](${img})](${page})`} />
        <CodeLine label="HTML (site)" code={`<a href="${page}"><img src="${img}" alt="Votos na Union Lab"></a>`} />
        <CodeLine label="Link de voto (Discord)" code={page} />
      </div>
    </section>
  );
}

interface Webhook {
  url: string;
  secret: string;
  lastStatus: number | null;
  lastError: string | null;
  lastAt: string | null;
}

const EXAMPLE = `app.post("/union-lab", (req, res) => {
  if (req.headers.authorization !== process.env.UNION_SECRET) return res.sendStatus(401);
  const { type, user, votes } = req.body; // type: "vote" ou "test"
  if (type === "vote") darRecompensa(user.id, votes);
  res.sendStatus(200);
});`;

/** Owner settings for the vote webhook. */
export function WebhookSection({ id }: { id: string }) {
  const { authToken, showToast } = useApp();
  const [webhook, setWebhook] = useState<Webhook | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [showSecret, setShowSecret] = useState(false);

  const call = async (path: string, method: string, body?: unknown) => {
    const res = await fetch(`/api/public/bots/${id}/webhook${path}`, {
      method,
      headers: { Authorization: `Bearer ${authToken}`, ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(data?.error || "Algo deu errado. Tente de novo.");
    return data;
  };

  useEffect(() => {
    if (!authToken) return;
    call("", "GET")
      .then((data) => {
        setWebhook(data.webhook);
        setUrl(data.webhook?.url ?? "");
      })
      .catch(() => null)
      .finally(() => setLoaded(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, authToken]);

  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    try {
      await fn();
    } catch (err) {
      showToast((err as Error).message, "error");
    } finally {
      setBusy(null);
    }
  };

  const save = () =>
    run("save", async () => {
      const data = await call("", "PUT", { url: url.trim() });
      setWebhook(data.webhook);
      showToast("Webhook salvo. Envie um teste para conferir.", "success");
    });
  const remove = () =>
    run("remove", async () => {
      await call("", "PUT", { url: null });
      setWebhook(null);
      setUrl("");
      showToast("Webhook removido.", "info");
    });
  const test = () =>
    run("test", async () => {
      const data = await call("/test", "POST");
      setWebhook(data.webhook);
      showToast(data.ok ? "Teste recebido pelo seu servidor!" : data.error, data.ok ? "success" : "error");
    });
  const newSecret = () =>
    run("secret", async () => {
      const data = await call("/secret", "POST");
      setWebhook(data.webhook);
      setShowSecret(true);
      showToast("Segredo trocado. Atualize no seu bot.", "info");
    });

  const dirty = url.trim() !== (webhook?.url ?? "");

  return (
    <section className={card}>
      <h2 className="text-lg font-extrabold text-white">Webhook de votos</h2>
      <p className="mb-4 text-sm text-slate-400">
        A cada voto, a Union Lab avisa o seu bot na hora. Use isso para dar uma recompensa a quem votou, como moedas ou um cargo.
      </p>

      {!loaded ? (
        <Loader2 className="h-6 w-6 animate-spin text-slate-600" />
      ) : (
        <div className="space-y-4">
          <div>
            <label htmlFor="webhook-url" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">Link do seu servidor</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="webhook-url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://meubot.com/union-lab"
                className="h-11 min-w-0 flex-1 rounded-xl border border-slate-800 bg-black/40 px-3 font-mono text-sm text-white placeholder:text-slate-600 focus:border-slate-600 focus:outline-none"
              />
              <Button onClick={save} disabled={!url.trim() || !dirty || !!busy} variant="premium" className="h-11">
                {busy === "save" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar"}
              </Button>
            </div>
          </div>

          {webhook && (
            <>
              <div>
                <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">Segredo</p>
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-black/40 p-2 pl-3">
                  <code className="min-w-0 flex-1 truncate font-mono text-xs text-slate-300">{showSecret ? webhook.secret : "•".repeat(32)}</code>
                  <button type="button" onClick={() => setShowSecret((s) => !s)} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white" aria-label={showSecret ? "Esconder segredo" : "Mostrar segredo"}>
                    {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                  <CopyButton text={webhook.secret} />
                  <button type="button" onClick={newSecret} disabled={!!busy} className="flex items-center gap-1.5 rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/[0.06]">
                    <RefreshCw className={cn("h-3.5 w-3.5", busy === "secret" && "animate-spin")} />
                    Trocar
                  </button>
                </div>
                <p className="mt-1.5 text-xs text-slate-500">Vai no cabeçalho <code className="text-slate-400">Authorization</code> de cada aviso. Confira antes de dar a recompensa.</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button onClick={test} disabled={!!busy || dirty} variant="outline" className="h-10 gap-2">
                  {busy === "test" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  Enviar teste
                </Button>
                <button type="button" onClick={remove} disabled={!!busy} className="flex items-center gap-1.5 text-sm font-bold text-slate-400 hover:text-red-400">
                  <Trash2 className="h-4 w-4" />
                  Remover
                </button>
                {webhook.lastAt && (
                  <span className={cn("flex items-center gap-1.5 text-sm font-semibold", webhook.lastError ? "text-red-400" : "text-emerald-400")}>
                    {webhook.lastError ? <XCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                    {webhook.lastError ?? `Último aviso entregue (código ${webhook.lastStatus})`}
                  </span>
                )}
              </div>
            </>
          )}

          <details className="rounded-xl border border-slate-800 bg-black/30 p-3 text-sm text-slate-300">
            <summary className="cursor-pointer font-bold text-slate-200">Como receber no seu bot</summary>
            <p className="mt-3">
              Enviamos um <b>POST</b> com JSON: <code className="text-slate-400">{"{ type, bot, user: { id, username }, votes, event, timestamp }"}</code>. Responda com 200 em até 5 segundos; se falhar, tentamos mais duas vezes.
            </p>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-black/60 p-3 font-mono text-xs leading-5 text-slate-300">{EXAMPLE}</pre>
          </details>
        </div>
      )}
    </section>
  );
}
