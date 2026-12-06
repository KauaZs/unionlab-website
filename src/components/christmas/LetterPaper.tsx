import "@fontsource-variable/caveat";
import "@fontsource-variable/playfair-display";
import { memo, type CSSProperties } from "react";
import { cn } from "@/lib/utils";

export const HAND_FONT = '"Caveat Variable", "Caveat", cursive';
export const SERIF_FONT = '"Playfair Display Variable", "Playfair Display", Georgia, serif';

const AIRMAIL =
  "repeating-linear-gradient(135deg, #c1121f 0 22px, #ffffff 22px 33px, #1d6b3a 33px 55px, #ffffff 55px 66px)";

/** Holly sprig: three spiky leaves and berries. */
export function Holly({ className, style }: { className?: string; style?: CSSProperties }) {
  const leaf = "M0 0 L18 -14 L30 -8 L42 -20 L56 -12 L70 -22 L86 -6 L70 8 L56 0 L42 12 L30 4 L18 12 Z";
  return (
    <svg viewBox="-60 -100 160 150" className={className} style={style} aria-hidden>
      <g transform="rotate(-20)">
        <path d={leaf} fill="#1d6b3a" />
        <path d="M4 0 L80 -6" stroke="#2f8f52" strokeWidth="2" />
      </g>
      <g transform="rotate(-72)">
        <path d={leaf} fill="#1d6b3a" />
        <path d="M4 0 L80 -6" stroke="#2f8f52" strokeWidth="2" />
      </g>
      <g transform="rotate(26)">
        <path d={leaf} fill="#1d6b3a" />
        <path d="M4 0 L80 -6" stroke="#2f8f52" strokeWidth="2" />
      </g>
      {[
        [4, -6],
        [16, 6],
        [-6, 8],
      ].map(([x, y]) => (
        <g key={`${x}${y}`}>
          <circle cx={x} cy={y} r="10" fill="#c1121f" />
          <circle cx={x - 3} cy={y - 3} r="3" fill="rgba(255,255,255,0.6)" />
        </g>
      ))}
    </svg>
  );
}

export function WaxSeal({ className, onClick, label }: { className?: string; onClick?: () => void; label?: string }) {
  const Tag = onClick ? "button" : "span";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      aria-label={label}
      className={cn("relative flex items-center justify-center rounded-full", className)}
      style={{
        background: "radial-gradient(circle at 35% 30%, #e0303d, #a50e1a 60%, #6f0710)",
        boxShadow: "0 6px 14px rgba(0,0,0,0.35), inset 0 -4px 8px rgba(0,0,0,0.3), inset 0 3px 6px rgba(255,255,255,0.25)",
      }}
    >
      <svg viewBox="-24 -24 48 48" className="h-1/2 w-1/2" aria-hidden>
        <polygon
          points={Array.from({ length: 10 }, (_, i) => {
            const a = -Math.PI / 2 + (i * Math.PI) / 5;
            const r = i % 2 ? 9 : 22;
            return `${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`;
          }).join(" ")}
          fill="rgba(255,220,200,0.6)"
        />
      </svg>
    </Tag>
  );
}

function Stamp({ avatarUrl, year }: { avatarUrl: string; year: number }) {
  return (
    <div className="relative shrink-0" aria-hidden>
      {/* Postmark */}
      <div
        className="absolute -left-14 top-6 hidden h-[86px] w-[86px] -rotate-12 flex-col items-center justify-center rounded-full border-[3px] border-[#3c281e]/50 text-center sm:-left-16 sm:flex"
        style={{ fontFamily: SERIF_FONT, boxShadow: "inset 0 0 0 5px transparent, inset 0 0 0 7px rgba(60,40,30,0.4)" }}
      >
        <span className="text-[9px] font-bold tracking-wider text-[#3c281e]/60">UNION LAB</span>
        <span className="text-[11px] font-bold text-[#3c281e]/70">25.12.{year}</span>
      </div>
      <div className="relative h-[112px] w-[94px] rotate-3 bg-white p-[9px] shadow-md sm:h-[128px] sm:w-[106px]">
        {/* Perforated edge: paper-colored dots punched along the border */}
        <span className="pointer-events-none absolute -inset-[3px] border-[6px] border-dotted border-[#fbf3e2]" />
        <div className="flex h-full flex-col bg-[#8d0b16] p-1">
          <img src={avatarUrl} alt="" className="min-h-0 w-full flex-1 object-cover" />
          <span className="pt-1 text-center text-[11px] font-bold text-white" style={{ fontFamily: SERIF_FONT }}>
            NATAL {year}
          </span>
        </div>
      </div>
    </div>
  );
}

interface LetterPaperProps {
  senderName: string;
  senderAvatar: string;
  receiverName: string;
  message: string;
  year: number;
  className?: string;
  placeholder?: string;
}

/** The Christmas letter as HTML, matching the image the bot sends. */
function LetterPaper({ senderName, senderAvatar, receiverName, message, year, className, placeholder }: LetterPaperProps) {
  const empty = !message.trim();
  return (
    <div className={cn("relative", className)}>
      <div className="rounded-[20px] p-3 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.65)] sm:p-4" style={{ background: AIRMAIL }}>
        <div
          className="relative overflow-hidden rounded-xl px-5 pb-6 pt-6 text-[#3b2416] sm:px-10 sm:pb-8 sm:pt-8"
          style={{ background: "linear-gradient(135deg, #fffaf0, #fbf3e2)" }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 sm:pr-14">
              <p className="text-4xl font-extrabold italic leading-none text-[#c1121f] sm:text-6xl" style={{ fontFamily: SERIF_FONT }}>
                Feliz Natal!
              </p>
              <p className="mt-2 text-xs italic text-[#3b2416]/60 sm:text-base" style={{ fontFamily: SERIF_FONT }}>
                Uma carta de Natal da comunidade Union Lab · {year}
              </p>
            </div>
            <Stamp avatarUrl={senderAvatar} year={year} />
          </div>

          <p className="mt-3 truncate text-3xl font-bold sm:text-4xl" style={{ fontFamily: HAND_FONT }}>
            Para: {receiverName}
          </p>
          <div className="mt-1 h-[3px] w-full rounded bg-[#e9b949] sm:w-4/5" />

          <p
            className={cn("mt-5 min-h-[11.5rem] whitespace-pre-wrap break-words text-[1.7rem] sm:text-[2rem]", empty && "text-[#3b2416]/35")}
            style={{
              fontFamily: HAND_FONT,
              lineHeight: "2.3rem",
              backgroundImage: "linear-gradient(transparent calc(100% - 2px), rgba(29,107,58,0.18) 0)",
              backgroundSize: "100% 2.3rem",
            }}
          >
            {empty ? placeholder ?? "Escreva sua mensagem…" : message}
          </p>

          <div className="mt-5 flex items-end justify-end gap-4">
            <div className="text-right">
              <p className="text-base italic text-[#3b2416]/70 sm:text-lg" style={{ fontFamily: SERIF_FONT }}>
                com carinho,
              </p>
              <p className="max-w-[16rem] truncate text-3xl font-bold leading-tight text-[#c1121f] sm:text-4xl" style={{ fontFamily: HAND_FONT }}>
                {senderName}
              </p>
            </div>
            <WaxSeal className="h-16 w-16 shrink-0 sm:h-20 sm:w-20" />
          </div>
        </div>
      </div>
      <Holly className="absolute -left-6 -top-8 w-24 sm:-left-8 sm:w-32" />
      <Holly className="absolute -bottom-6 -right-6 w-20 -scale-x-100 sm:w-28" />
    </div>
  );
}

/** Memoized: it sits next to the editor and is costly to redraw on every key press. */
export default memo(LetterPaper);
