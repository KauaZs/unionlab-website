/** YouTube tutorial of each code on the channel (code id -> video id). */
const VIDEO_BY_CODE: Record<string, string> = {
  oJwOoM: "QPQNuyHcbUQ", // Mines
  CBAkSg: "7kKOorYbUCs", // Entrada e saída
  gbVzmS: "wmrn0sYNIPw", // Jogo do copo
  "8sTtcb": "qApnWXCdFKY", // BlackJack
  INSSLW: "qApnWXCdFKY", // BlackJack (same code, published twice)
  "0uOFwH": "izzRYPW175s", // Eval
  "2ACcxx": "izzRYPW175s", // Eval (same code, published twice)
  "1uf8Mi": "TRvX6UwagZc", // Work com seleção de emprego
  gIp4N7: "LS59DBJXWec", // Sistema de VIP
  rZ2QsZ: "dWw6B6jP6YY", // PPT com aposta
  y9ManD: "9IwZzYWCfsM", // Slots
  Flk5kH: "JqRASQKWEpc", // Rank
  UKJUSm: "IL93PK-rajY", // Coinflip
  DN6ZsR: "sA4GAfe6Elg", // Ban em slash command
  Cmpucq: "IRrOb3GVgFI", // Mute
};

const YOUTUBE_LINK = /(?:youtube\.com\/(?:watch\?(?:\S*?&)?v=|shorts\/)|youtu\.be\/)([\w-]{11})(?![\w-])/;

/** Video of a code. New video codes don't need the list above: a YouTube link in the description is enough. */
export function codeVideoId(code: { id: string; description?: string | null; isVideo?: boolean }): string | null {
  if (!code.isVideo) return null;
  return VIDEO_BY_CODE[code.id] ?? code.description?.match(YOUTUBE_LINK)?.[1] ?? null;
}
