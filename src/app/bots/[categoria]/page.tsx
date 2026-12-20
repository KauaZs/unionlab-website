import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import BotCard from "@/components/BotCard";
import { fetchJson, getServerApiUrl } from "@/lib/api";
import { CATEGORIES, categoriesOf } from "@/lib/categories";
import { CATEGORY_PAGES } from "@/lib/category-pages";
import { cn } from "@/lib/utils";
import type { Bot } from "@/lib/types";

// The list follows the votes; rebuilt at most every 10 minutes.
export const revalidate = 600;

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ categoria: c.id }));
}

type Props = { params: Promise<{ categoria: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { categoria } = await params;
  const page = CATEGORY_PAGES[categoria];
  if (!page) return {};
  return {
    title: `${page.title} - Union Lab`,
    description: page.intro,
    alternates: { canonical: `/bots/${categoria}` },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { categoria } = await params;
  const category = CATEGORIES.find((c) => c.id === categoria);
  const page = CATEGORY_PAGES[categoria];
  if (!category || !page) notFound();

  const all = await fetchJson<Bot[]>(`${getServerApiUrl()}/api/public/bots`, { next: { revalidate } }).catch(() => []);
  const bots = all.filter((b) => categoriesOf(b.tags).some((c) => c.id === category.id)).sort((a, b) => b.votes - a.votes);
  const Icon = category.icon;

  return (
    <div className="space-y-8">
      <div>
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-400 hover:text-white">
          <ArrowLeft className="h-4 w-4" />
          Todos os bots
        </Link>
        <div className="mt-5 flex items-start gap-4">
          <span className={cn("flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border", category.bg, category.border)}>
            <Icon className={cn("h-7 w-7", category.text)} aria-hidden />
          </span>
          <div className="min-w-0">
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{page.title}</h1>
            <p className="mt-2 max-w-2xl text-base text-slate-400">{page.intro}</p>
            <p className="mt-2 text-sm font-semibold text-slate-500">
              {bots.length === 1 ? "1 bot" : `${bots.length} bots`} · do mais votado para o menos votado
            </p>
          </div>
        </div>
      </div>

      {bots.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {bots.map((bot, i) => (
            <BotCard key={bot.id} bot={bot} rank={bot.votes > 0 ? i + 1 : undefined} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-slate-800 px-6 py-14 text-center">
          <p className="text-lg font-bold text-white">Ainda não tem bots nessa categoria.</p>
          <p className="mt-1 text-base text-slate-400">Tem um bot assim? Ele pode ser o primeiro.</p>
          <Link href="/addbot" className="mt-5 inline-flex h-11 items-center rounded-xl bg-white px-5 text-sm font-extrabold text-black hover:bg-zinc-200">
            Publicar meu bot
          </Link>
        </div>
      )}

      <nav aria-label="Outras categorias" className="flex flex-wrap gap-2 border-t border-slate-900 pt-6">
        {CATEGORIES.filter((c) => c.id !== category.id).map((c) => {
          const I = c.icon;
          return (
            <Link key={c.id} href={`/bots/${c.id}`} className={cn("flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-bold hover:bg-white/[0.04]", c.border, c.text)}>
              <I className="h-4 w-4" aria-hidden />
              {c.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
