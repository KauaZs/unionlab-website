"use client";

import { useSyncExternalStore } from "react";

function everySecond(onChange: () => void) {
  const id = setInterval(onChange, 1000);
  return () => clearInterval(id);
}

/** Current time in whole seconds (as ms), ticking; null on the server and during hydration. */
export function useNow(): number | null {
  return useSyncExternalStore(everySecond, () => Math.floor(Date.now() / 1000) * 1000, () => null);
}
