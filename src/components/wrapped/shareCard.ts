import { formatNumber, type WrappedData } from "@/lib/wrapped";

const W = 1080;
const H = 1920;
const FONT = '"Plus Jakarta Sans Variable", "Plus Jakarta Sans", sans-serif';

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function draw(data: WrappedData, avatar: HTMLImageElement | null) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Background: deep night with an indigo/fuchsia aurora, like the site.
  ctx.fillStyle = "#07060f";
  ctx.fillRect(0, 0, W, H);
  const glow = (x: number, y: number, r: number, color: string) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  };
  glow(W * 0.2, 260, 760, "rgba(99,102,241,0.55)");
  glow(W * 0.95, 900, 700, "rgba(217,70,239,0.35)");
  glow(W * 0.3, H - 200, 700, "rgba(56,189,248,0.25)");

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = `700 40px ${FONT}`;
  ctx.fillText("UNION LAB", W / 2, 150);
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 96px ${FONT}`;
  ctx.fillText(`Retrospectiva ${data.year}`, W / 2, 260);

  // Avatar + name
  const ay = 320;
  const ar = 100;
  if (avatar) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, ay + ar, ar, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(avatar, W / 2 - ar, ay, ar * 2, ar * 2);
    ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(W / 2, ay + ar, ar + 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 64px ${FONT}`;
  ctx.fillText(data.user.username, W / 2, avatar ? ay + 290 : ay + 100);

  // Stat tiles
  const s = data.stats;
  const tiles = [
    { label: "votos dados", value: s.votes },
    { label: "unicoins ganhos", value: s.unicoinsEarned },
    { label: "reps recebidas", value: s.repsReceived },
    { label: "maior streak", value: s.bestStreak, suffix: " dias" },
    { label: "avaliações", value: s.reviews },
    { label: "corridas", value: s.racesPlayed },
  ].filter((t) => t.value > 0).slice(0, 6);

  const top = avatar ? ay + 360 : ay + 170;
  const tileW = 440;
  const tileH = 200;
  const gap = 32;
  tiles.forEach((t, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = W / 2 - tileW - gap / 2 + col * (tileW + gap);
    const y = top + row * (tileH + gap);
    roundRect(ctx, x, y, tileW, tileH, 40);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = `800 84px ${FONT}`;
    ctx.fillText(formatNumber(t.value) + (t.suffix ?? ""), x + tileW / 2, y + 108);
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.font = `600 34px ${FONT}`;
    ctx.fillText(t.label, x + tileW / 2, y + 160);
  });

  // Favorite bot + persona
  const rows = Math.ceil(tiles.length / 2);
  let y = top + rows * (tileH + gap) + 60;
  if (data.favoriteBot) {
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.font = `600 36px ${FONT}`;
    ctx.fillText("Bot favorito", W / 2, y);
    ctx.fillStyle = "#ffffff";
    ctx.font = `800 58px ${FONT}`;
    ctx.fillText(data.favoriteBot.username, W / 2, y + 70);
    y += 150;
  }
  ctx.fillStyle = "rgba(255,255,255,0.65)";
  ctx.font = `600 36px ${FONT}`;
  ctx.fillText("Meu perfil do ano", W / 2, y);
  const grad = ctx.createLinearGradient(W / 2 - 400, 0, W / 2 + 400, 0);
  grad.addColorStop(0, "#a5b4fc");
  grad.addColorStop(1, "#f0abfc");
  ctx.fillStyle = grad;
  ctx.font = `800 72px ${FONT}`;
  ctx.fillText(data.persona.title, W / 2, y + 85);

  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = `700 38px ${FONT}`;
  ctx.fillText("unionlab.app", W / 2, H - 90);
  return canvas;
}

function toBlob(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) => {
    try {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("empty"))), "image/png");
    } catch (err) {
      reject(err);
    }
  });
}

/** Renders the 1080×1920 summary card. Falls back to no avatar if the image can't be used on a canvas. */
export async function renderShareCard(data: WrappedData, avatarUrl: string): Promise<Blob> {
  await document.fonts.ready;
  const avatar = await loadImage(avatarUrl).catch(() => null);
  try {
    return await toBlob(draw(data, avatar));
  } catch {
    // A cross-origin avatar without CORS headers "taints" the canvas; draw it without the avatar.
    return toBlob(draw(data, null));
  }
}
