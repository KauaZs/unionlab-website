"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/admin/logs", label: "Logs" },
  { href: "/admin/temporadas", label: "Temporadas" },
];

/** Tabs between the admin pages. */
export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Administração" className="mb-6 flex w-fit gap-1 rounded-xl border border-slate-800 bg-zinc-950/70 p-1">
      {LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={pathname === l.href ? "page" : undefined}
          className={cn("rounded-lg px-4 py-1.5 text-sm font-bold", pathname === l.href ? "bg-white text-black" : "text-slate-400 hover:text-white")}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
