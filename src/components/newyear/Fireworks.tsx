"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#f0c75e", "#fff3cf", "#a5b4fc", "#f472b6", "#7dd3fc"];

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  span: number;
  color: string;
}

/** Fireworks filling the parent (which must be positioned). Pauses off screen; draws nothing with reduced motion. */
export default function Fireworks({ everyMs = 900, className }: { everyMs?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let nextBurst = 0;
    let sparks: Spark[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const burst = () => {
      const x = width * (0.08 + Math.random() * 0.84);
      const y = height * (0.12 + Math.random() * 0.45);
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const speed = Math.min(260, 70 + height * 0.32);
      for (let i = 0; i < 46; i++) {
        const angle = (i / 46) * Math.PI * 2;
        const v = speed * (0.45 + Math.random() * 0.55);
        sparks.push({ x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, life: 0, span: 1.1 + Math.random() * 0.7, color });
      }
    };

    const draw = (time: number) => {
      const dt = Math.min(0.05, (time - (last || time)) / 1000);
      last = time;
      if (time >= nextBurst) {
        burst();
        nextBurst = time + everyMs * (0.6 + Math.random() * 0.8);
      }
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      ctx.lineWidth = 2;
      sparks = sparks.filter((s) => (s.life += dt) < s.span);
      for (const s of sparks) {
        const drag = Math.pow(0.22, dt);
        s.vx *= drag;
        s.vy = s.vy * drag + 60 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        ctx.globalAlpha = 1 - s.life / s.span;
        ctx.strokeStyle = s.color;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 0.05, s.y - s.vy * 0.05);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      frame = requestAnimationFrame(draw);
    };

    resize();
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    visible.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      visible.disconnect();
    };
  }, [everyMs]);

  return <canvas ref={ref} aria-hidden className={className} />;
}
