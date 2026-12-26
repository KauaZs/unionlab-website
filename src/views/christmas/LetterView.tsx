"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download, Loader2, LogIn, MailX } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { startLogin } from "@/lib/api";
import { LETTERS_UNTIL, avatarOf, type ChristmasLetterData } from "@/lib/christmas";
import ChristmasScene, { ChristmasLights } from "@/components/christmas/ChristmasScene";
import LetterPaper, { HAND_FONT, SERIF_FONT, WaxSeal } from "@/components/christmas/LetterPaper";
import { cn } from "@/lib/utils";

type Stage = "closed" | "opening" | "open";

/** Big envelope; clicking the wax seal lifts the flap and the letter slides out. */
function Envelope({ from, stage, onOpen }: { from: string; stage: Stage; onOpen: () => void }) {
  return (
    <div className="mx-auto w-full max-w-lg" style={{ perspective: 1200 }}>
      <div className="rounded-2xl p-2.5 shadow-2xl shadow-black/60" style={{ background: "repeating-linear-gradient(135deg, #c1121f 0 18px, #fff 18px 27px, #1d6b3a 27px 45px, #fff 45px 54px)" }}>
        <div className="relative aspect-[1.6] rounded-xl" style={{ background: "#f3e6cc", transformStyle: "preserve-3d" }}>
          <div className="absolute inset-0 rounded-xl" style={{ background: "#ead9b8", clipPath: "polygon(0 100%, 50% 45%, 100% 100%)" }} />
          <div
            className={cn("absolute inset-x-0 top-0 h-[58%]", stage !== "closed" && "xmas-flap")}
            style={{ background: "#e2cea6", clipPath: "polygon(0 0, 100% 0, 50% 100%)", backfaceVisibility: "visible" }}
          />
          {stage === "closed" && (
            <WaxSeal onClick={onOpen} label="Abrir a carta" className="xmas-wobble absolute left-1/2 top-[58%] h-20 w-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-110" />
          )}
          <p className="absolute inset-x-0 bottom-4 truncate px-6 text-center text-3xl font-bold text-[#3b2416]" style={{ fontFamily: HAND_FONT }}>
            De: {from}
          </p>
        </div>
      </div>
      {stage === "closed" && <p className="mt-5 text-center text-sm font-bold text-white">Clique no lacre pra abrir a sua carta 💌</p>}
    </div>
  );
}

export default function LetterView({ id }: { id: string }) {
  const { user, authToken, showToast } = useApp();
  const [letter, setLetter] = useState<ChristmasLetterData | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [expired, setExpired] = useState(false);
  const [stage, setStage] = useState<Stage>("closed");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!authToken) return;
    fetch(`/api/public/christmas/letters/${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${authToken}` } })
      .then((r) => {
        if (r.status === 410) setExpired(true);
        return r.ok ? r.json() : Promise.reject();
      })
      .then((data: ChristmasLetterData) => {
        setLetter(data);
        // The author already knows what's inside.
        if (data.viewer === "sender") setStage("open");
      })
      .catch(() => setNotFound(true));
  }, [authToken, id]);

  const open = () => {
    setStage("opening");
    setTimeout(() => setStage("open"), 750);
  };

  const download = async () => {
    if (!authToken || !letter) return;
    setDownloading(true);
    try {
      const res = await fetch(`/api/public/christmas/letters/${encodeURIComponent(letter.id)}/image`, { headers: { Authorization: `Bearer ${authToken}` } });
      if (!res.ok) throw new Error();
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = `carta-de-natal-${letter.year}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      showToast("Não foi possível baixar a imagem.", "error");
    } finally {
      setDownloading(false);
    }
  };

  let content: React.ReactNode;
  if (!user || !authToken) {
    content = (
      <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-[#081629]/95 p-7 text-center">
        <p className="text-xl font-extrabold text-white">Esta carta é só pra quem a recebeu 💌</p>
        <p className="mt-1 text-sm text-slate-300">Entre com o Discord pra abrir.</p>
        <button onClick={startLogin} className="mx-auto mt-5 flex h-11 items-center gap-2 rounded-xl bg-white px-6 text-sm font-extrabold text-black hover:bg-zinc-200">
          <LogIn className="h-4 w-4" />
          Login com Discord
        </button>
      </div>
    );
  } else if (notFound) {
    content = (
      <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-[#081629]/95 p-7 text-center">
        <MailX className="mx-auto h-10 w-10 text-[#e9b949]" />
        <p className="mt-3 text-xl font-extrabold text-white">{expired ? "Esta carta já foi guardada" : "Carta não encontrada"}</p>
        <p className="mt-1 text-sm text-slate-300">
          {expired ? `As cartas ficaram abertas no site até ${LETTERS_UNTIL}.` : "Ela pode ser de outra pessoa, ou ainda não ter sido entregue."}
        </p>
      </div>
    );
  } else if (!letter) {
    content = (
      <div className="flex justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-white/70" />
      </div>
    );
  } else if (stage !== "open") {
    content = <Envelope from={letter.sender?.username ?? "alguém"} stage={stage} onOpen={open} />;
  } else {
    const receiverName = letter.receiver?.username ?? (letter.viewer === "sender" ? "alguém especial 🎁" : user.username);
    content = (
      <div className="space-y-10">
        <div className="xmas-letter-out mx-auto max-w-4xl">
          <LetterPaper
            senderName={letter.sender?.username ?? "Alguém"}
            senderAvatar={avatarOf(letter.sender, 256)}
            receiverName={receiverName}
            message={letter.message}
            year={letter.year}
          />
        </div>
        <p className="text-center text-sm font-semibold text-slate-300">Disponível no site até {LETTERS_UNTIL}. Baixe a imagem se quiser guardar.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={download}
            disabled={downloading}
            className="flex h-11 items-center gap-2 rounded-xl bg-[#c1121f] px-5 text-sm font-extrabold text-white shadow-lg shadow-red-900/50 hover:bg-[#d4202e] disabled:opacity-60"
          >
            {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Baixar imagem da carta
          </button>
          <Link href="/natal" className="flex h-11 items-center gap-2 rounded-xl bg-white/10 px-5 text-sm font-bold text-white ring-1 ring-white/20 hover:bg-white/15">
            <ArrowLeft className="h-4 w-4" />
            Cartas de Natal
          </Link>
        </div>
      </div>
    );
  }

  const title =
    letter?.viewer === "sender"
      ? letter.delivered
        ? `A carta que você escreveu para ${letter.receiver?.username ?? "alguém"}`
        : "A carta que você escreveu"
      : notFound
        ? "Cartas de Natal"
        : "Chegou uma carta pra você!";

  return (
    <>
      <ChristmasScene />
      <div className="relative z-10 -mt-2 space-y-8 pb-24">
        <section className="relative px-4 pb-2 pt-20 text-center">
          <ChristmasLights className="absolute inset-x-0 top-0 h-16" />
          <p className="text-sm font-extrabold uppercase tracking-[0.25em] text-[#e9b949]">Correio do Papai Noel{letter ? ` · ${letter.year}` : ""}</p>
          <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-extrabold italic leading-tight text-white drop-shadow-[0_4px_20px_rgba(193,18,31,0.45)] sm:text-6xl" style={{ fontFamily: SERIF_FONT }}>
            {title}
          </h1>
        </section>
        {content}
      </div>
    </>
  );
}
