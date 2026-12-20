import { offlineText } from "@/lib/dates";
import { cn } from "@/lib/utils";

/** Online / offline pill; nothing when the API didn't send the status. */
export function BotStatus({ offlineMinutes, className }: { offlineMinutes?: number | null; className?: string }) {
  if (offlineMinutes === undefined) return null;
  const online = offlineMinutes === null;
  return (
    <span
      className={cn(
        "flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
        online ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300" : "border-slate-800 bg-slate-900/70 text-slate-400",
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", online ? "bg-emerald-400" : "bg-slate-500")} aria-hidden />
      {online ? "Online" : offlineText(offlineMinutes)}
    </span>
  );
}

/** Small dot for the corner of a bot avatar. */
export function StatusDot({ offlineMinutes, className }: { offlineMinutes?: number | null; className?: string }) {
  if (offlineMinutes === undefined) return null;
  const online = offlineMinutes === null;
  const label = online ? "Online" : offlineText(offlineMinutes);
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className={cn("absolute h-4 w-4 rounded-full border-[3px] border-zinc-950", online ? "bg-emerald-400" : "bg-slate-500", className)}
    />
  );
}
