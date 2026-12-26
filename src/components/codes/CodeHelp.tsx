import DiscordIcon from "@/components/DiscordIcon";
import YouTubeIcon from "@/components/YouTubeIcon";
import { DISCORD_INVITE_URL, YOUTUBE_CHANNEL_URL } from "@/lib/site";

/** Under a code: where to ask for help. Most visitors here come from a YouTube video and don't know the server yet. */
export default function CodeHelp() {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-[#5865F2]/25 bg-[#5865F2]/10 p-5 md:flex-row md:items-center md:justify-between">
      <div>
        <h3 className="text-base font-extrabold text-white">Não funcionou no seu bot?</h3>
        <p className="mt-0.5 text-sm font-medium text-slate-400">Mande sua dúvida no servidor da Union Lab, que a gente ajuda.</p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <a
          href={DISCORD_INVITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 items-center gap-2 rounded-xl bg-[#5865F2] px-4 text-sm font-extrabold text-white transition-colors hover:bg-[#4752C4]"
        >
          <DiscordIcon className="h-4 w-4" />
          Pedir ajuda
        </a>
        <a
          href={YOUTUBE_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-black/25 px-4 text-sm font-bold text-slate-200 transition-colors hover:bg-black/45"
        >
          <YouTubeIcon className="h-4 w-4 text-red-500" />
          Mais tutoriais
        </a>
      </div>
    </section>
  );
}
