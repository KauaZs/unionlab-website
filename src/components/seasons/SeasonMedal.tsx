import { useId } from "react";
import { cn } from "@/lib/utils";
import { emblemOf } from "@/lib/seasons";

interface SeasonMedalProps {
  emblem: string;
  /** Season number on the ribbon. */
  number?: number;
  className?: string;
}

/** The season's symbol: a shield with its emblem and number. */
export default function SeasonMedal({ emblem, number, className }: SeasonMedalProps) {
  const id = useId();
  const { icon: Icon, color } = emblemOf(emblem);
  return (
    <svg viewBox="0 0 100 116" className={cn("shrink-0", className)} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <path d="M50 3 L93 18 V56 C93 82 74 99 50 109 C26 99 7 82 7 56 V18 Z" fill="#0a0a0f" />
      <path d="M50 3 L93 18 V56 C93 82 74 99 50 109 C26 99 7 82 7 56 V18 Z" fill={`url(#${id})`} />
      <path d="M50 11 L86 23.5 V56 C86 77.5 70 92 50 101 C30 92 14 77.5 14 56 V23.5 Z" fill="#0b0b12" fillOpacity="0.82" />
      <path d="M50 11 L86 23.5 V56 C86 60 85.4 64 84.4 67.5 L15.6 34 V23.5 Z" fill="#fff" fillOpacity="0.05" />
      <Icon x={29} y={number === undefined ? 32 : 24} width={42} height={42} color={color} strokeWidth={2} />
      {number !== undefined && (
        <text x="50" y="87" textAnchor="middle" fontSize="20" fontWeight="900" fill="#fff" style={{ fontFamily: "var(--font-outfit), sans-serif" }}>
          {number}
        </text>
      )}
    </svg>
  );
}
