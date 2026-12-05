import { Plus, Puzzle, Trash2 } from "lucide-react";

export interface CodeComplement {
  name: string;
  code: string;
}

export const MAX_COMPLEMENTS = 5;
export const MAX_COMPLEMENT_NAME = 80;
export const MAX_CODE_LENGTH = 20000;
/** Complements (an $onInteraction and friends) only make sense for BDScript. */
export const supportsComplements = (language: string) => language.toLowerCase() === "bdscript";

const SUGGESTIONS = ["$onInteraction[]", "$onJoined", "$alwaysReply", "$onReaction"];

/** Client-side mirror of the API checks; returns the first problem, if any. */
export function complementsError(list: CodeComplement[]) {
  for (const [i, c] of list.entries()) {
    if (!c.name.trim()) return `Dê um nome ao complemento ${i + 1}.`;
    if (!c.code.trim()) return `O complemento "${c.name.trim()}" está sem código.`;
  }
  return null;
}

/** List of extra commands that ship with a BDScript code, each copied on its own. */
export default function ComplementsEditor({ value, onChange }: { value: CodeComplement[]; onChange: (next: CodeComplement[]) => void }) {
  const update = (i: number, patch: Partial<CodeComplement>) => onChange(value.map((c, j) => (j === i ? { ...c, ...patch } : c)));

  return (
    <div className="space-y-3 rounded-2xl border border-violet-500/20 bg-violet-500/[0.04] p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-extrabold text-slate-200">
            <Puzzle className="h-3.5 w-3.5 text-violet-400" />
            Complementos <span className="font-bold text-slate-500">(opcional)</span>
          </p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
            Comandos extras que o principal precisa, como um <code className="text-violet-300">$onInteraction</code>. Cada um aparece num bloco separado, com o próprio botão de copiar.
          </p>
        </div>
        <span className="shrink-0 text-[11px] font-bold text-slate-500">
          {value.length}/{MAX_COMPLEMENTS}
        </span>
      </div>

      {value.map((c, i) => (
        <div key={i} className="space-y-2 rounded-xl border border-slate-900 bg-slate-950/60 p-3">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-violet-500/15 text-[11px] font-black text-violet-300">{i + 1}</span>
            <input
              type="text"
              value={c.name}
              onChange={(e) => update(i, { name: e.target.value })}
              maxLength={MAX_COMPLEMENT_NAME}
              placeholder="Nome / trigger, ex: $onInteraction[confirmar]"
              aria-label={`Nome do complemento ${i + 1}`}
              className="min-w-0 flex-1 rounded-lg border border-slate-900/80 bg-slate-900/60 px-3 py-2 font-mono text-xs text-white outline-none placeholder:text-slate-600 focus:border-slate-800"
            />
            <button
              type="button"
              onClick={() => onChange(value.filter((_, j) => j !== i))}
              aria-label={`Remover complemento ${i + 1}`}
              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-red-500/10 hover:text-red-400"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          {!c.name && (
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => update(i, { name: s })}
                  className="rounded-md border border-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-400 transition-colors hover:border-violet-500/40 hover:text-violet-300"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          <textarea
            value={c.code}
            onChange={(e) => update(i, { code: e.target.value })}
            maxLength={MAX_CODE_LENGTH}
            placeholder="Código do complemento..."
            aria-label={`Código do complemento ${i + 1}`}
            className="block min-h-[140px] w-full resize-y whitespace-pre rounded-lg border border-slate-900/80 bg-slate-900/60 px-3 py-2 font-mono text-xs text-slate-300 outline-none placeholder:text-slate-600 focus:border-slate-800"
          />
        </div>
      ))}

      {value.length < MAX_COMPLEMENTS && (
        <button
          type="button"
          onClick={() => onChange([...value, { name: "", code: "" }])}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-violet-500/30 py-2.5 text-xs font-bold text-violet-300 transition-colors hover:bg-violet-500/10"
        >
          <Plus className="h-3.5 w-3.5" />
          Adicionar complemento
        </button>
      )}
    </div>
  );
}
