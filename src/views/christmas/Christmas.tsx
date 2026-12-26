"use client";

import { memo, useCallback, useDeferredValue, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Gift, Loader2, LogIn, LogOut, Mail, PenLine, Send, Sparkles, TreePine, Trash2, Users } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { startLogin } from "@/lib/api";
import { LETTERS_UNTIL, apiError, avatarOf, type ChristmasState } from "@/lib/christmas";
import ChristmasScene, { ChristmasLights } from "@/components/christmas/ChristmasScene";
import LetterPaper, { HAND_FONT, SERIF_FONT, WaxSeal } from "@/components/christmas/LetterPaper";
import { cn } from "@/lib/utils";
import { DISCORD_INVITE_URL } from "@/lib/site";
import DiscordIcon from "@/components/DiscordIcon";

const EMOJIS = ["🎄", "🎅", "🎁", "⛄", "❄️", "✨", "❤️", "🦌", "🔔", "🍪", "🌟", "🥂"];

const TERMS = [
  { icon: "🎁", text: "Sua carta vai para outro participante, sorteado à meia-noite do Natal. E você recebe a carta de alguém!" },
  { icon: "🧑‍🎄", text: "Quem receber vai ver a sua carta, o seu nome de usuário e o seu avatar." },
  { icon: "📅", text: "As cartas são entregues no dia 25 de dezembro pela DM do bot, com a imagem da carta e um link pra abrir aqui no site." },
  { icon: "🎬", text: "Sua carta, nome, avatar e quem a recebeu podem aparecer no vídeo especial de Natal da Union Lab no YouTube." },
  { icon: "💌", text: "Cada pessoa escreve uma única carta. Você pode editar ou sair do evento até a véspera de Natal." },
  { icon: "🎀", text: "Quem escrever uma carta e estiver no servidor da Union Lab no Discord concorre a um Nitro Booster, sorteado no dia 25. O resultado sai no servidor." },
  { icon: "🔔", text: "Mantenha suas DMs abertas pra receber a sua. Se estiverem fechadas, a carta continua disponível aqui no site." },
  { icon: "🤝", text: "Espalhe carinho: cartas ofensivas serão removidas e quem as escreveu sai do evento." },
];

function Countdown({ target }: { target: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = Math.max(0, new Date(target).getTime() - now);
  const parts = [
    { label: "dias", value: Math.floor(left / 86_400_000) },
    { label: "horas", value: Math.floor(left / 3_600_000) % 24 },
    { label: "min", value: Math.floor(left / 60_000) % 60 },
    { label: "seg", value: Math.floor(left / 1000) % 60 },
  ];
  return (
    <div className="flex justify-center gap-2 sm:gap-3" aria-label="Tempo até a entrega das cartas">
      {parts.map((p) => (
        <div key={p.label} className="w-[4.5rem] rounded-2xl border border-white/15 bg-white/10 py-3 text-center sm:w-24">
          <p className="text-3xl font-black tabular-nums text-white sm:text-4xl">{String(p.value).padStart(2, "0")}</p>
          <p className="text-[11px] font-bold uppercase tracking-wider text-white/60">{p.label}</p>
        </div>
      ))}
    </div>
  );
}

const Steps = memo(function Steps() {
  const steps = [
    { icon: PenLine, title: "Escreva", text: "Até 24/12, escreva sua carta aqui no site e veja como ela vai ficar." },
    { icon: Sparkles, title: "O sorteio", text: "À meia-noite do Natal, o Papai Noel embaralha as cartas entre os participantes." },
    { icon: Gift, title: "Receba", text: "Cada um recebe uma carta na DM e ganha o cargo de Natal no servidor." },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {steps.map((s, i) => (
        <div key={s.title} className="rounded-2xl border border-white/10 bg-[#0b1d36]/90 p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#c1121f] text-sm font-black text-white shadow-lg shadow-red-900/40">{i + 1}</span>
            <s.icon className="h-5 w-5 text-[#e9b949]" />
            <p className="font-extrabold text-white">{s.title}</p>
          </div>
          <p className="mt-2 text-sm text-slate-300">{s.text}</p>
        </div>
      ))}
    </div>
  );
});

/** Nitro giveaway: the prize before the draw, the winner after it. */
const Giveaway = memo(function Giveaway({ state }: { state: ChristmasState }) {
  const draw = state.draw;
  if (!draw) return null;
  const winner = draw.winner;
  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-[#e9b949]/30 p-5 shadow-2xl shadow-black/40 sm:p-6"
      style={{ background: "radial-gradient(80% 140% at 0% 0%, rgba(233,185,73,0.25), transparent 60%), radial-gradient(70% 140% at 100% 100%, rgba(193,18,31,0.3), transparent 60%), #0b1d36" }}
    >
      <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        {winner ? (
          <img src={avatarOf(winner)} alt="" className="h-16 w-16 shrink-0 rounded-full ring-4 ring-[#e9b949]" />
        ) : (
          <span className="xmas-wobble relative mt-3 h-14 w-16 shrink-0" aria-hidden>
            {/* bow */}
            <span className="absolute -top-3 left-1/2 h-4 w-5 -translate-x-[95%] rotate-[-25deg] rounded-full border-[3px] border-[#e9b949]" />
            <span className="absolute -top-3 left-1/2 h-4 w-5 -translate-x-[5%] rotate-[25deg] rounded-full border-[3px] border-[#e9b949]" />
            {/* box with a gold ribbon */}
            <span
              className="absolute inset-0 overflow-hidden rounded-xl shadow-lg shadow-red-950/50 ring-1 ring-white/15"
              style={{ background: "linear-gradient(135deg, #e0303d, #8d0b16)" }}
            >
              <span className="absolute inset-y-0 left-1/2 w-3 -translate-x-1/2 bg-[#e9b949]" />
              <span className="absolute inset-x-0 top-[38%] h-3 bg-[#e9b949]" />
            </span>
            <span className="absolute -top-1 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#f3cd6a] ring-2 ring-[#c99a2e]" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#e9b949]">Sorteio de Natal</p>
          {winner ? (
            <>
              <p className="mt-1 text-xl font-extrabold text-white">🎉 {winner.username} ganhou o {draw.prize}!</p>
              <p className="text-sm text-slate-300">Sorteado entre os membros do servidor que escreveram uma carta. Parabéns e feliz Natal! 🎄</p>
            </>
          ) : (
            <>
              <p className="mt-1 text-xl font-extrabold text-white">Escreveu uma carta? Você concorre a um {draw.prize}!</p>
              <p className="text-sm text-slate-300">
                O sorteio é no dia 25, a partir das {draw.hour}h, entre todos que escreveram uma carta <strong className="text-white">e estão no nosso servidor do Discord</strong>. O resultado sai lá. 🎁
              </p>
            </>
          )}
        </div>
        {!winner && state.phase === "writing" && (draw.inServer === false ? (
          <a
            href={DISCORD_INVITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex shrink-0 items-center gap-2 rounded-xl bg-[#5865F2] px-4 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-indigo-950/50 transition-colors hover:bg-[#4752c4]"
          >
            <DiscordIcon className="h-4 w-4" />
            Entrar no servidor pra concorrer
          </a>
        ) : (
          state.letter &&
          draw.inServer && (
            <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#1d6b3a]/40 px-3 py-1.5 text-xs font-bold text-[#7ff0a8] ring-1 ring-[#3ddc84]/40">
              <Check className="h-3.5 w-3.5" />
              Você está concorrendo
            </span>
          )
        ))}
      </div>
    </div>
  );
});

function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-3xl border border-white/10 bg-[#081629]/95 p-5 shadow-2xl shadow-black/40 sm:p-7", className)}>{children}</div>;
}

/** Closed envelope that leads to a letter. */
function EnvelopeLink({ href, from, title }: { href: string; from: string; title: string }) {
  return (
    <Link href={href} className="group mx-auto block w-full max-w-md">
      <div
        className="rounded-2xl p-2 shadow-2xl shadow-black/50 transition-transform duration-300 group-hover:-translate-y-1"
        style={{ background: "repeating-linear-gradient(135deg, #c1121f 0 16px, #fff 16px 24px, #1d6b3a 24px 40px, #fff 40px 48px)" }}
      >
        <div className="relative aspect-[1.6] overflow-hidden rounded-xl" style={{ background: "#f3e6cc" }}>
          <div className="absolute inset-0" style={{ background: "#ead9b8", clipPath: "polygon(0 100%, 50% 45%, 100% 100%)" }} />
          <div className="absolute inset-x-0 top-0 h-[58%]" style={{ background: "#e2cea6", clipPath: "polygon(0 0, 100% 0, 50% 100%)", filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.15))" }} />
          <WaxSeal className="xmas-wobble absolute left-1/2 top-[58%] h-16 w-16 -translate-x-1/2 -translate-y-1/2" />
          <p className="absolute inset-x-0 bottom-3 truncate px-4 text-center text-2xl font-bold text-[#3b2416]" style={{ fontFamily: HAND_FONT }}>
            De: {from}
          </p>
        </div>
      </div>
      <p className="mt-4 text-center text-sm font-bold text-white">{title}</p>
      <p className="text-center text-xs font-semibold text-[#e9b949] group-hover:underline">Clique pra abrir ✨</p>
    </Link>
  );
}

export default function Christmas() {
  const { user, authToken, showToast } = useApp();
  const [state, setState] = useState<ChristmasState | null>(null);
  const [error, setError] = useState(false);
  const [draft, setDraft] = useState("");
  // The preview may lag behind the typing on slow phones; the text box never does.
  const preview = useDeferredValue(draft);
  const [accepted, setAccepted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const load = useCallback(() => {
    fetch("/api/public/christmas", { headers: authToken ? { Authorization: `Bearer ${authToken}` } : {} })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: ChristmasState) => {
        setState(data);
        setDraft(data.letter?.message ?? "");
        setError(false);
      })
      .catch(() => setError(true));
  }, [authToken]);

  useEffect(load, [load]);

  const insertEmoji = (emoji: string) => {
    const el = textRef.current;
    const start = el?.selectionStart ?? draft.length;
    const end = el?.selectionEnd ?? draft.length;
    const next = draft.slice(0, start) + emoji + draft.slice(end);
    if (state && next.length > state.limits.max) return;
    setDraft(next);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + emoji.length, start + emoji.length);
    });
  };

  const save = async () => {
    if (!authToken || !state) return;
    setSaving(true);
    try {
      const res = await fetch("/api/public/christmas/letter", {
        method: "PUT",
        headers: { Authorization: `Bearer ${authToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({ message: draft, acceptTerms: true }),
      });
      if (!res.ok) throw new Error(await apiError(res, "Não foi possível salvar sua carta."));
      const body = await res.json();
      showToast(body.created ? "Carta guardada no saco do Papai Noel! 🎅" : "Carta atualizada! ✨");
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Não foi possível salvar sua carta.", "error");
    } finally {
      setSaving(false);
    }
  };

  const leave = async () => {
    if (!authToken) return;
    setSaving(true);
    try {
      const res = await fetch("/api/public/christmas/letter", { method: "DELETE", headers: { Authorization: `Bearer ${authToken}` } });
      if (!res.ok) throw new Error(await apiError(res, "Não foi possível sair do evento."));
      showToast("Você saiu do evento. Sua carta foi apagada.", "info");
      setAccepted(false);
      setConfirmLeave(false);
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Não foi possível sair do evento.", "error");
    } finally {
      setSaving(false);
    }
  };

  const year = state?.year ?? new Date().getFullYear();
  const myName = user?.username ?? "você";
  const myAvatar = user ? avatarOf({ id: user.id, username: user.username, avatar: user.avatar }, 256) : avatarOf(null);
  const max = state?.limits.max ?? 800;
  const min = state?.limits.min ?? 10;
  const tooShort = draft.trim().length < min;
  const unchanged = state?.letter?.message === draft.trim();

  const editing = !!user && !!authToken && state?.phase === "writing" && (!!state.letter || accepted);

  let body: React.ReactNode;
  if (error) {
    body = (
      <Panel className="text-center">
        <p className="font-bold text-white">O trenó atrasou! Não foi possível carregar o evento.</p>
        <button onClick={load} className="mt-3 rounded-xl bg-white px-4 py-2 text-sm font-bold text-black">
          Tentar de novo
        </button>
      </Panel>
    );
  } else if (!state) {
    body = (
      <div className="flex justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-white/70" />
      </div>
    );
  } else if (state.phase === "closed") {
    body = (
      <Panel className="text-center">
        <Mail className="mx-auto h-10 w-10 text-[#e9b949]" />
        <p className="mt-3 text-xl font-extrabold text-white">O Correio do Papai Noel fechou</p>
        <p className="mt-1 text-sm text-slate-300">As cartas ficaram abertas até {LETTERS_UNTIL}. Se o bot conseguiu te mandar a sua, ela continua na DM. Em dezembro tem mais.</p>
      </Panel>
    );
  } else if (state.phase === "soon") {
    body = (
      <Panel className="text-center">
        <TreePine className="mx-auto h-10 w-10 text-[#3ddc84]" />
        <p className="mt-3 text-xl font-extrabold text-white">O Correio do Papai Noel abre em dezembro</p>
        <p className="mt-1 text-sm text-slate-300">Volte no dia 1º de dezembro pra escrever a sua carta. 🎅</p>
      </Panel>
    );
  } else if (!user || !authToken) {
    body = (
      <Panel className="text-center">
        <Mail className="mx-auto h-10 w-10 text-[#e9b949]" />
        <p className="mt-3 text-xl font-extrabold text-white">
          {state.phase === "writing" ? "Entre pra escrever a sua carta" : "Entre pra ver as suas cartas"}
        </p>
        <p className="mt-1 text-sm text-slate-300">Use a sua conta do Discord. É ela que o Papai Noel usa pra entregar as cartas. 🦌</p>
        <button onClick={startLogin} className="mx-auto mt-5 flex h-11 items-center gap-2 rounded-xl bg-white px-6 text-sm font-extrabold text-black hover:bg-zinc-200">
          <LogIn className="h-4 w-4" />
          Login com Discord
        </button>
      </Panel>
    );
  } else if (state.phase === "delivered") {
    body = (
      <div className="space-y-6">
        {state.received ? (
          <Panel>
            <EnvelopeLink href={`/natal/carta/${state.received.id}`} from={state.received.sender?.username ?? "alguém"} title={`${state.received.sender?.username ?? "Alguém"} escreveu uma carta pra você! 💌`} />
          </Panel>
        ) : (
          <Panel className="text-center">
            <p className="text-xl font-extrabold text-white">{state.letter ? "Sua carta ainda está a caminho… 🛷" : "O Natal chegou! 🎄"}</p>
            <p className="mt-1 text-sm text-slate-300">
              {state.letter
                ? "As renas estão entregando as cartas uma por uma. Volte daqui a pouquinho!"
                : `Você não participou da troca de cartas deste ano, mas ${state.participants} pessoas participaram. Te esperamos no próximo Natal!`}
            </p>
          </Panel>
        )}
        {state.letter?.delivered && (
          <Panel className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <img src={avatarOf(state.letter.receiver)} alt="" className="h-14 w-14 rounded-full ring-2 ring-[#e9b949]" />
            <div className="flex-1">
              <p className="font-extrabold text-white">Sua carta foi entregue para {state.letter.receiver?.username ?? "um participante"}! 🎁</p>
              <p className="text-sm text-slate-300">Obrigado por espalhar o espírito natalino na Union Lab.</p>
            </div>
            <Link href={`/natal/carta/${state.letter.id}`} className="rounded-xl bg-white/10 px-4 py-2 text-sm font-bold text-white ring-1 ring-white/20 hover:bg-white/15">
              Ver a carta que escrevi
            </Link>
          </Panel>
        )}
      </div>
    );
  } else if (!state.letter && !accepted) {
    body = (
      <Panel>
        <h2 className="text-2xl font-extrabold text-white" style={{ fontFamily: SERIF_FONT }}>
          📜 Regras do Correio do Papai Noel
        </h2>
        <ul className="mt-4 space-y-3">
          {TERMS.map((t) => (
            <li key={t.text} className="flex gap-3 rounded-2xl bg-white/5 p-3 text-sm text-slate-200 ring-1 ring-white/10">
              <span className="text-lg leading-none">{t.icon}</span>
              <span>{t.text}</span>
            </li>
          ))}
        </ul>
        <button
          onClick={() => setAccepted(true)}
          className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#c1121f] text-sm font-extrabold text-white shadow-lg shadow-red-900/50 transition-colors hover:bg-[#d4202e]"
        >
          <Check className="h-4 w-4" />
          Li e aceito, quero participar!
        </button>
      </Panel>
    );
  } else {
    body = (
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <Panel className="lg:sticky lg:top-24">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-2xl font-extrabold text-white" style={{ fontFamily: SERIF_FONT }}>
              {state.letter ? "Sua carta ✨" : "Escreva sua carta ✍️"}
            </h2>
            {state.letter && (
              <span className="flex items-center gap-1.5 rounded-full bg-[#1d6b3a]/40 px-3 py-1 text-xs font-bold text-[#7ff0a8] ring-1 ring-[#3ddc84]/40">
                <Check className="h-3.5 w-3.5" />
                Guardada
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-300">Quem vai receber é surpresa até a meia-noite do Natal. Capriche! 🎅</p>
          <textarea
            ref={textRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value.slice(0, max))}
            rows={9}
            maxLength={max}
            placeholder="Querido(a) amigo(a) da Union Lab…"
            className="mt-4 w-full resize-y rounded-2xl border border-white/15 bg-[#fbf3e2] p-4 text-2xl leading-snug text-[#3b2416] placeholder:text-[#3b2416]/35 focus:outline-none focus:ring-4 focus:ring-[#e9b949]/50"
            style={{ fontFamily: HAND_FONT }}
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1">
              {EMOJIS.map((e) => (
                <button key={e} type="button" onClick={() => insertEmoji(e)} className="rounded-lg px-1.5 py-1 text-lg transition-transform hover:scale-125 hover:bg-white/10" aria-label={`Inserir ${e}`}>
                  {e}
                </button>
              ))}
            </div>
            <span className={cn("text-xs font-bold tabular-nums", draft.length > max * 0.9 ? "text-amber-300" : "text-slate-400")}>
              {draft.length}/{max}
            </span>
          </div>
          <button
            onClick={save}
            disabled={saving || tooShort || unchanged}
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#c1121f] text-sm font-extrabold text-white shadow-lg shadow-red-900/50 transition-colors hover:bg-[#d4202e] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {state.letter ? (unchanged ? "Carta guardada" : "Salvar alterações") : "Enviar para o Papai Noel"}
          </button>
          {tooShort && draft.length > 0 && <p className="mt-2 text-center text-xs text-slate-400">Escreva pelo menos {min} caracteres.</p>}
          {state.letter &&
            (confirmLeave ? (
              <div className="mt-4 rounded-2xl bg-red-950/50 p-3 text-center ring-1 ring-red-500/30">
                <p className="text-sm font-bold text-white">Sair do evento? Sua carta será apagada.</p>
                <div className="mt-3 flex justify-center gap-2">
                  <button onClick={leave} disabled={saving} className="flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-500">
                    <Trash2 className="h-3.5 w-3.5" />
                    Sim, sair
                  </button>
                  <button onClick={() => setConfirmLeave(false)} className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/15">
                    Continuar participando
                  </button>
                </div>
              </div>
            ) : (
              <button onClick={() => setConfirmLeave(true)} className="mx-auto mt-4 flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-red-300">
                <LogOut className="h-3.5 w-3.5" />
                Sair do evento
              </button>
            ))}
        </Panel>

        <div className="pt-4 lg:pt-2">
          <p className="mb-5 text-center text-xs font-extrabold uppercase tracking-[0.2em] text-white/60">Prévia da sua carta</p>
          <LetterPaper senderName={myName} senderAvatar={myAvatar} receiverName="alguém especial 🎁" message={preview} year={year} />
        </div>
      </div>
    );
  }

  return (
    <>
      <ChristmasScene calm={editing} />
      <div className="relative z-10 -mt-2 space-y-10 pb-24">
        <section className="relative overflow-hidden rounded-3xl px-4 pb-10 pt-20 text-center">
          <ChristmasLights className="absolute inset-x-0 top-0 h-16" />
          <p className="text-sm font-extrabold uppercase tracking-[0.25em] text-[#e9b949]">Union Lab · Natal {year}</p>
          <h1 className="mx-auto mt-3 max-w-3xl text-5xl font-extrabold italic leading-[1.05] text-white drop-shadow-[0_4px_20px_rgba(193,18,31,0.45)] sm:text-7xl" style={{ fontFamily: SERIF_FONT }}>
            Cartas de Natal
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-slate-200 sm:text-lg">
            {state?.phase === "delivered"
              ? `As cartas foram entregues! Você pode ler e baixar as suas aqui até ${LETTERS_UNTIL}.`
              : state?.phase === "closed"
                ? "Obrigado a todo mundo que escreveu uma carta neste Natal."
                : "Escreva uma carta pra alguém da comunidade e receba outra de volta. O Papai Noel entrega tudo na sua DM à meia-noite do dia 25. 🎅🎄"}
          </p>
          {state?.phase === "writing" && (
            <div className="mt-8 space-y-4">
              <Countdown target={state.deliverAt} />
              <p className="flex items-center justify-center gap-1.5 text-sm font-semibold text-slate-300">
                <Users className="h-4 w-4 text-[#e9b949]" />
                <strong className="text-white">{state.participants}</strong> {state.participants === 1 ? "pessoa já escreveu" : "pessoas já escreveram"} sua carta
              </p>
            </div>
          )}
        </section>

        {state?.phase === "writing" && <Steps />}
        {state && state.phase !== "soon" && <Giveaway state={state} />}
        {body}
      </div>
    </>
  );
}
