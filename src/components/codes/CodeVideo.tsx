"use client";

import { useState } from "react";
import { Play } from "lucide-react";

/** Tutorial of a code: a compact card, so the code stays in sight, that turns into the player when clicked. */
export default function CodeVideo({ videoId, title }: { videoId: string; title: string }) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-900 bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`}
          title={`Vídeo: ${title}`}
          className="aspect-video w-full"
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group flex w-full items-center gap-4 rounded-2xl border border-slate-900 bg-slate-950/40 p-3 text-left transition-colors hover:border-slate-700 sm:gap-5"
    >
      <span className="relative block aspect-video w-32 shrink-0 overflow-hidden rounded-xl bg-slate-900 sm:w-48">
        <img src={`https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`} alt="" className="h-full w-full object-cover" />
        <span className="absolute inset-0 flex items-center justify-center bg-black/25">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-white transition-transform group-hover:scale-110">
            <Play className="ml-0.5 h-4 w-4 fill-current" />
          </span>
        </span>
      </span>
      <span className="min-w-0">
        <span className="block text-base font-extrabold text-white">Veja o tutorial em vídeo</span>
        <span className="mt-1 block text-sm font-medium text-slate-400">O passo a passo deste código, no canal da Union Lab.</span>
      </span>
    </button>
  );
}
