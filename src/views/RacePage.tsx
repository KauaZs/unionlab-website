"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Check, Flag, Handshake, Loader2, RotateCcw, Trophy } from "lucide-react";
import { Button } from "../components/ui/button";
import RaceGame from "../components/race/RaceGame";
import Track from "../components/race/Track";
import { startLogin } from "@/lib/api";
import { avatarUrl, COLORS, raceAction, type RaceData } from "@/lib/race";
import { cn } from "@/lib/utils";

interface RacePageProps {
  raceId: string;
  user: { id: string; username: string; avatar: string | null; unicoins: number } | null;
  onUpdateUser: () => void;
  showToast: (msg: string, type: "success" | "error" | "info") => void;
}

/** How long to wait between refreshes; null stops them. */
const POLL_MS: Record<RaceData["status"], number | null> = {
  pending: 1200,
  accepted: 1000,
  active: 350,
  // Keeps going so a rematch request shows up.
  completed: 3000,
  cancelled: null,
  expired: null,
};

const CLOSED: Record<string, string> = {
  expired: "O convite expirou depois de 5 minutos sem resposta. Nenhuma Unicoin foi descontada.",
  declined: "O desafio foi recusado. Nenhuma Unicoin foi descontada.",
  withdrawn: "O desafiante cancelou o convite. Nenhuma Unicoin foi descontada.",
  left: "Um dos jogadores saiu antes da largada. As apostas foram devolvidas.",
  timeout: "A corrida não começou ou não terminou a tempo. As apostas foram devolvidas.",
};

const formatCoins = (n: number) => n.toLocaleString("pt-BR");

function Countdown({ deadline, serverNow }: { deadline: number; serverNow: () => number }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const update = () => setLeft(Math.max(0, Math.ceil((deadline - serverNow()) / 1000)));
    update();
    const timer = setInterval(update, 500);
    return () => clearInterval(timer);
  }, [deadline, serverNow]);
  if (left === null) return null;
  return <span className="font-mono font-bold tabular-nums text-white">{`${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}</span>;
}

export default function RacePage({ raceId, user, onUpdateUser, showToast }: RacePageProps) {
  const router = useRouter();
  const [race, setRace] = useState<RaceData | null>(null);
  const [missing, setMissing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [record, setRecord] = useState<{ a: number; b: number } | null>(null);

  const clock = useRef({ offset: 0, rtt: Infinity });
  const serverNow = useCallback(() => Date.now() + clock.current.offset, []);

  // Answers can arrive out of order; never go back in time.
  const apply = useCallback((next: RaceData) => setRace((prev) => (prev && prev.id === next.id && prev.now > next.now ? prev : next)), []);

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = async () => {
      let delay: number | null = 2000;
      try {
        const sent = Date.now();
        const res = await fetch(`/api/public/races/${raceId}`);
        const received = Date.now();
        if (stopped) return;
        if (res.status === 404) return setMissing(true);
        if (!res.ok) throw new Error();
        const data = (await res.json()) as RaceData;
        // The quickest answer gives the most accurate clock.
        if (received - sent < clock.current.rtt) clock.current = { offset: data.now - (sent + received) / 2, rtt: received - sent };
        apply(data);
        delay = POLL_MS[data.status];
      } catch {
        // Connection hiccup: try again.
      }
      if (!stopped && delay !== null) timer = setTimeout(load, delay);
    };
    load();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [raceId, apply]);

  const status = race?.status;
  useEffect(() => {
    if (status !== "pending" && status !== "completed") return;
    fetch(`/api/public/races/${raceId}/record`)
      .then((res) => (res.ok ? res.json() : null))
      .then(setRecord)
      .catch(() => undefined);
  }, [raceId, status]);

  // Bets are taken, paid or given back when the status changes.
  const lastStatus = useRef(status);
  useEffect(() => {
    if (lastStatus.current && status !== lastStatus.current) onUpdateUser();
    lastStatus.current = status;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the status changes
  }, [status]);

  const act = async (run: () => Promise<void>) => {
    setBusy(true);
    try {
      await run();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Algo deu errado.", "error");
    } finally {
      setBusy(false);
    }
  };
  const send = (action: string, body?: object) => act(async () => apply(await raceAction(raceId, action, body)));
  const rematch = () =>
    act(async () => {
      const { id } = await raceAction<{ id: string }>(raceId, "rematch");
      router.push(`/race/${id}`);
    });

  if (missing) {
    return (
      <div className="mx-auto max-w-md space-y-4 py-16 text-center">
        <AlertTriangle className="mx-auto h-12 w-12 text-red-500" />
        <h1 className="text-xl font-bold text-white">Corrida não encontrada</h1>
        <Button onClick={() => router.push("/")} variant="outline">Voltar para o início</Button>
      </div>
    );
  }
  if (!race) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-zinc-500" />
      </div>
    );
  }

  const isA = user?.id === race.playerA.id;
  const isB = user?.id === race.playerB.id;
  const me = isA ? race.playerA : isB ? race.playerB : null;
  const winner = race.winnerId === race.playerA.id ? race.playerA : race.winnerId === race.playerB.id ? race.playerB : null;
  const prize = formatCoins(race.bet * 2);

  const versus = (
    <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-3 sm:gap-8">
      {[race.playerA, race.playerB].map((player, i) => (
        <div key={player.id} className={cn("min-w-0 text-center", i === 1 && "order-3")}>
          <img src={avatarUrl(player)} alt="" className="mx-auto h-20 w-20 rounded-full border-4 object-cover sm:h-28 sm:w-28" style={{ borderColor: COLORS[i] }} />
          <p className="mt-3 truncate text-base font-extrabold text-white sm:text-lg">{player.username}</p>
          {race.status === "accepted" ? (
            <p className={cn("mt-1 inline-flex items-center gap-1 text-sm font-bold", player.ready ? "text-emerald-400" : "text-zinc-500")}>
              {player.ready && <Check className="h-4 w-4" />}
              {player.ready ? "Pronto" : "Aguardando"}
            </p>
          ) : (
            <p className="mt-1 text-sm text-zinc-400">{i === 0 ? "Desafiante" : "Desafiado"}</p>
          )}
        </div>
      ))}
      <div className="order-2 self-center pb-12 text-center">
        <p className="text-3xl font-black italic text-zinc-600 sm:text-5xl">VS</p>
        {record && record.a + record.b > 0 && <p className="mt-1 whitespace-nowrap text-sm font-bold text-zinc-400">{record.a} x {record.b}</p>}
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Corrida</h1>
        <p className="mt-1 text-base text-zinc-400">
          Valendo <span className="font-extrabold text-amber-400">{prize} Unicoins</span>
        </p>
      </div>

      <div className="rounded-3xl border border-zinc-800 bg-zinc-950/80 p-4 sm:p-8">
        {race.status === "pending" && (
          <div className="space-y-7">
            {versus}
            <div className="mx-auto max-w-sm space-y-4 text-center">
              {isB ? (
                <>
                  <p className="text-sm text-zinc-300">Aceitando, {formatCoins(race.bet)} Unicoins saem da sua conta. Quem vence leva tudo.</p>
                  <div className="flex gap-3">
                    <Button onClick={() => send("accept")} disabled={busy} variant="premium" className="h-12 flex-1 text-base font-extrabold">Aceitar</Button>
                    <Button onClick={() => send("cancel")} disabled={busy} variant="outline" className="h-12 flex-1 text-base font-bold">Recusar</Button>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-sm text-zinc-300">Aguardando {race.playerB.username} aceitar o desafio.</p>
                  {isA && <Button onClick={() => send("cancel")} disabled={busy} variant="outline" className="h-11 w-full font-bold">Cancelar desafio</Button>}
                  {!user && <Button onClick={startLogin} variant="premium" className="h-11 w-full font-bold">É você? Entre com o Discord</Button>}
                </>
              )}
              {race.deadline && <p className="text-sm text-zinc-500">O convite expira em <Countdown deadline={race.deadline} serverNow={serverNow} /></p>}
            </div>
          </div>
        )}

        {race.status === "accepted" && (
          <div className="space-y-7">
            {versus}
            <div className="mx-auto max-w-sm space-y-4 text-center">
              <p className="text-sm text-zinc-300">
                Na corrida, troque de marcha quando o ponteiro passar no <b className="text-emerald-400">verde</b>. Se errar, o motor afoga.
              </p>
              {me ? (
                <>
                  <Button onClick={() => send("ready", { ready: !me.ready })} disabled={busy} variant={me.ready ? "outline" : "premium"} className="h-12 w-full text-base font-extrabold">
                    {me.ready ? "Esperar mais um pouco" : "Estou pronto"}
                  </Button>
                  <button onClick={() => send("cancel")} disabled={busy} className="text-sm font-semibold text-zinc-400 underline hover:text-white">Sair e devolver as apostas</button>
                </>
              ) : (
                !user && <Button onClick={startLogin} variant="premium" className="h-11 w-full font-bold">É você? Entre com o Discord</Button>
              )}
              {race.deadline && <p className="text-sm text-zinc-500">A largada precisa acontecer em <Countdown deadline={race.deadline} serverNow={serverNow} /></p>}
            </div>
          </div>
        )}

        {race.status === "active" && <RaceGame race={race} userId={user?.id} serverNow={serverNow} onRace={apply} />}

        {race.status === "completed" && (
          <div className="space-y-6 text-center">
            {winner ? <Trophy className="mx-auto h-14 w-14 text-amber-400" /> : <Handshake className="mx-auto h-14 w-14 text-zinc-300" />}
            <div>
              <h2 className="text-3xl font-black text-white">{!winner ? "Empate!" : me ? (winner.id === me.id ? "Você venceu!" : "Você perdeu") : `${winner.username} venceu!`}</h2>
              <p className="mt-1 text-base text-zinc-400">
                {!winner ? "As apostas foram devolvidas." : me && winner.id === me.id ? `+${prize} Unicoins na sua conta.` : `${winner.username} levou ${prize} Unicoins.`}
              </p>
            </div>
            {race.playerA.lane && race.playerB.lane && (
              <Track players={[race.playerA, race.playerB]} progress={[race.playerA.lane.progress, race.playerB.lane.progress]} winnerId={race.winnerId} />
            )}
            {winner?.lane?.finishedAt != null && (
              <p className="flex flex-wrap items-center justify-center gap-1.5 text-sm text-zinc-400">
                <Flag className="h-4 w-4" />
                Tempo: <b className="text-white">{(winner.lane.finishedAt / 1000).toFixed(2).replace(".", ",")}s</b>
                {record && record.a + record.b > 0 && <span>· {race.playerA.username} {record.a} x {record.b} {race.playerB.username}</span>}
              </p>
            )}
            <div className="mx-auto flex max-w-sm gap-3">
              {me && (
                <Button onClick={rematch} disabled={busy} variant="premium" className="h-12 flex-1 gap-2 text-base font-extrabold">
                  <RotateCcw className="h-5 w-5" />
                  {race.rematchId ? "Ver revanche" : "Revanche"}
                </Button>
              )}
              <Button onClick={() => router.push("/")} variant="outline" className="h-12 flex-1 text-base font-bold">Início</Button>
            </div>
          </div>
        )}

        {(race.status === "cancelled" || race.status === "expired") && (
          <div className="space-y-4 py-4 text-center">
            <AlertTriangle className="mx-auto h-12 w-12 text-zinc-500" />
            <h2 className="text-xl font-bold text-white">{race.status === "expired" ? "Desafio expirado" : "Corrida cancelada"}</h2>
            <p className="mx-auto max-w-sm text-sm text-zinc-400">{CLOSED[race.status === "expired" ? "expired" : race.endReason ?? ""] ?? "Esta corrida foi cancelada."}</p>
            <Button onClick={() => router.push("/")} variant="outline">Voltar para o início</Button>
          </div>
        )}
      </div>
    </div>
  );
}
