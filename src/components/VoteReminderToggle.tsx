"use client";

import { useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { cn } from "@/lib/utils";

/** "Me avise quando liberar": a site notification and a Discord DM when the vote is ready again. */
export default function VoteReminderToggle() {
  const { user, setUser, authToken, showToast } = useApp();
  const [busy, setBusy] = useState(false);
  if (!user) return null;
  const on = !!user.voteReminder;

  const toggle = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/public/users/vote-reminder", {
        method: "PUT",
        headers: { Authorization: `Bearer ${authToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !on }),
      });
      if (!res.ok) throw new Error();
      setUser((u) => (u ? { ...u, voteReminder: !on } : u));
      showToast(!on ? "Combinado! Avisamos aqui e no seu privado do Discord." : "Lembrete desligado.", !on ? "success" : "info");
    } catch {
      showToast("Não foi possível mudar o lembrete. Tente de novo.", "error");
    } finally {
      setBusy(false);
    }
  };

  const Icon = on ? Bell : BellOff;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={toggle}
      disabled={busy}
      className="flex w-full items-center gap-2.5 rounded-xl px-1 py-1 text-left text-xs font-semibold text-slate-400 hover:text-slate-200 disabled:opacity-60"
    >
      <span className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors", on ? "bg-emerald-500" : "bg-slate-700")}>
        <span className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all", on ? "left-[18px]" : "left-0.5")} />
      </span>
      <Icon className={cn("h-3.5 w-3.5", on && "text-emerald-400")} aria-hidden />
      Avisar quando o voto liberar
    </button>
  );
}
