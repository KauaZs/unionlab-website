"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { raceAction, type RaceData, type ShiftResponse } from "@/lib/race";
import { RACE, gearOf, needleAt, newLane, shift, type Lane, type Shift } from "@/lib/raceEngine";
import Track from "./Track";

const SWEEP = 240;
const angleOf = (p: number) => -SWEEP / 2 + p * SWEEP;

function arc(from: number, to: number, r = 84) {
  const point = (p: number) => {
    const a = ((angleOf(p) - 90) * Math.PI) / 180;
    return `${(100 + Math.cos(a) * r).toFixed(2)} ${(100 + Math.sin(a) * r).toFixed(2)}`;
  };
  return `M${point(from)} A${r} ${r} 0 ${(to - from) * SWEEP > 180 ? 1 : 0} 1 ${point(to)}`;
}

const RESULT: Record<Shift, { text: string; color: string }> = {
  perfect: { text: "PERFEITO!", color: "text-emerald-400" },
  good: { text: "BOA!", color: "text-amber-300" },
  miss: { text: "MOTOR AFOGOU!", color: "text-red-400" },
};

interface RaceGameProps {
  race: RaceData;
  userId: string | undefined;
  /** Current time on the server's clock. */
  serverNow: () => number;
  onRace: (race: RaceData) => void;
}

export default function RaceGame({ race, userId, serverNow, onRace }: RaceGameProps) {
  const side = userId === race.playerA.id ? "playerA" : userId === race.playerB.id ? "playerB" : null;
  const seed = race.seed ?? 0;
  const startsAt = race.startsAt ?? 0;

  // Shifts show up at once; the server confirms them right after.
  const [local, setLocal] = useState<Lane | null>(null);
  const [feedback, setFeedback] = useState<{ result: Shift; n: number } | null>(null);
  const [secondsToStart, setSecondsToStart] = useState(99);
  const [secondsLeft, setSecondsLeft] = useState(RACE.maxMs / 1000);
  const waiting = useRef(0);
  const queue = useRef(Promise.resolve());
  const needle = useRef<SVGGElement>(null);

  const confirmed = (side && race[side].lane) || newLane();
  const lane = local ?? confirmed;
  const laneRef = useRef(lane);
  useEffect(() => {
    laneRef.current = lane;
  });

  useEffect(() => {
    let frame = 0;
    const draw = () => {
      const at = serverNow() - startsAt;
      const p = at < 0 ? 0 : needleAt(seed, laneRef.current, at);
      needle.current?.setAttribute("transform", `rotate(${angleOf(p)} 100 100)`);
      setSecondsToStart(Math.ceil(-at / 1000));
      setSecondsLeft(Math.max(0, Math.ceil((RACE.maxMs - Math.max(0, at)) / 1000)));
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [seed, startsAt, serverNow]);

  const rival = side === "playerA" ? race.playerB : race.playerA;
  const decided = lane.finishedAt !== null || !!rival.lane?.finishedAt;

  const tap = useCallback(() => {
    if (!side || decided) return;
    const at = Math.round(serverNow() - startsAt);
    if (at < 0) return;
    const move = shift(seed, laneRef.current, at);
    if (!move) return;
    laneRef.current = move.lane;
    setLocal(move.lane);
    setFeedback((prev) => ({ result: move.result, n: (prev?.n ?? 0) + 1 }));
    navigator.vibrate?.(move.result === "miss" ? [60, 40, 60] : 20);

    waiting.current++;
    queue.current = queue.current
      .then(() => raceAction<ShiftResponse>(race.id, "shift", { at }))
      .then((res) => onRace(res.race))
      // The next poll brings the real state.
      .catch(() => undefined)
      .then(() => {
        waiting.current--;
        if (waiting.current === 0) setLocal(null);
      });
  }, [side, decided, serverNow, startsAt, seed, race.id, onRace]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== "Space" && e.code !== "Enter") return;
      e.preventDefault();
      if (!e.repeat) tap();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tap]);

  const started = secondsToStart <= 0;
  const progressOf = (key: "playerA" | "playerB") => (key === side ? lane.progress : race[key].lane?.progress ?? 0);
  const { mark } = gearOf(seed, lane.gear);

  return (
    <div className="space-y-4">
      <div className="relative">
        <Track players={[race.playerA, race.playerB]} progress={[progressOf("playerA"), progressOf("playerB")]} moving={started} />
        {!started && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl bg-black/60" role="status">
            <div className="flex gap-2.5 rounded-full bg-black px-4 py-2.5">
              {[3, 2, 1].map((n) => (
                <span key={n} className={cn("h-6 w-6 rounded-full", secondsToStart <= n ? "bg-red-500 shadow-[0_0_16px_#ef4444]" : "bg-zinc-800")} />
              ))}
            </div>
            <span className="text-5xl font-black text-white">{secondsToStart <= 3 ? secondsToStart : "Preparar"}</span>
          </div>
        )}
      </div>

      {side ? (
        <div className="flex select-none flex-col items-center">
          <div className="relative w-full max-w-[220px]">
            <svg viewBox="0 0 200 165" className="w-full" aria-hidden>
              <circle cx="100" cy="100" r="96" fill="#0a0a0a" />
              <path d={arc(0, 1)} fill="none" stroke="#27272a" strokeWidth="16" />
              <path d={arc(mark - RACE.goodWindow, Math.min(1, mark + RACE.goodWindow))} fill="none" stroke="#f59e0b" strokeWidth="16" />
              <path d={arc(mark - RACE.perfectWindow, mark + RACE.perfectWindow)} fill="none" stroke="#10b981" strokeWidth="20" />
              <g ref={needle}>
                <path d="M93 100 L99 16 L101 16 L107 100 Z" fill="#fff" />
              </g>
              <circle cx="100" cy="100" r="30" fill="#18181b" stroke="#3f3f46" strokeWidth="2" />
              <text x="100" y="97" textAnchor="middle" fontSize="9" fontWeight="700" fill="#a1a1aa">MARCHA</text>
              <text x="100" y="117" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff">{lane.gear + 1}</text>
            </svg>
          </div>
          <div className="h-9" aria-live="polite">
            {feedback && (
              <p key={feedback.n} className={cn("race-feedback text-2xl font-black", RESULT[feedback.result].color)}>
                {RESULT[feedback.result].text}
              </p>
            )}
          </div>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              tap();
            }}
            disabled={!started || decided}
            className="h-20 w-full max-w-md touch-manipulation rounded-2xl bg-orange-500 text-2xl font-black text-black shadow-[0_7px_0_#9a3412] transition-transform active:translate-y-1.5 active:shadow-[0_1px_0_#9a3412] disabled:opacity-40"
          >
            {decided ? "CONFERINDO CHEGADA…" : "TROCAR MARCHA"}
          </button>
          <p className="mt-4 text-center text-sm text-zinc-400">
            Aperte quando o ponteiro passar no <b className="text-emerald-400">verde</b>
            <span className="hidden sm:inline"> (ou use a barra de espaço)</span> · {secondsLeft}s
          </p>
        </div>
      ) : (
        <p className="text-center text-sm font-semibold text-zinc-400">Você está assistindo ao vivo · {secondsLeft}s</p>
      )}
    </div>
  );
}
