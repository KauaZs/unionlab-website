const DAY = 86400000;

/** True when the ISO date is within the last `days` days. */
export function isRecent(iso: string | undefined | null, days = 7, now = Date.now()) {
  if (!iso) return false;
  const t = new Date(iso).getTime();
  return !Number.isNaN(t) && now - t < days * DAY;
}

/** "Offline há 2 horas" from the minutes the API sends. */
export function offlineText(minutes: number) {
  if (minutes < 60) return minutes <= 1 ? "Offline agora" : `Offline há ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `Offline há ${hours} ${hours === 1 ? "hora" : "horas"}`;
  const days = Math.round(hours / 24);
  return `Offline há ${days} ${days === 1 ? "dia" : "dias"}`;
}
