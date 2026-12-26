"use client";

import { defaultAvatar, thanksAvatar, type ThanksPerson } from "@/lib/thanks";
import { cn } from "@/lib/utils";

function showDefault(el: HTMLImageElement, id: string) {
  const fallback = defaultAvatar(id);
  if (el.src !== fallback) el.src = fallback;
}

/** Avatar of someone on the thank-you wall. */
export default function ThanksFace({ person, size, className }: { person: Pick<ThanksPerson, "id" | "avatar">; size: 128 | 256; className?: string }) {
  return (
    <img
      src={thanksAvatar(person, size)}
      alt=""
      loading="lazy"
      decoding="async"
      // Pictures changed after the snapshot stop existing on Discord. The ref catches the ones that failed before hydration.
      ref={(el) => {
        if (el?.complete && !el.naturalWidth) showDefault(el, person.id);
      }}
      onError={(e) => showDefault(e.currentTarget, person.id)}
      className={cn("object-cover", className)}
    />
  );
}
