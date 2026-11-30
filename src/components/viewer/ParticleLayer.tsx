"use client";

import { useEffect, useRef } from "react";
import { PARTICLE_MOTION, particleColor, particleCount } from "@/lib/particles";
import type { WebIntensity, WebParticleEffect } from "@/types/letter";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  alpha: number;
  phase: number;
}

const SPEED_BY_INTENSITY: Record<WebIntensity, number> = {
  light: 0.7,
  medium: 1,
  rich: 1.35,
};

function drawHeart(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  ctx.moveTo(0, r * 0.45);
  ctx.bezierCurveTo(-r, -r * 0.25, -r * 0.9, -r, 0, -r * 0.35);
  ctx.bezierCurveTo(r * 0.9, -r, r, -r * 0.25, 0, r * 0.45);
  ctx.fill();
}

function drawPetal(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.85, r * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.15, -r * 0.15, r, 0);
  ctx.quadraticCurveTo(r * 0.15, r * 0.15, 0, r);
  ctx.quadraticCurveTo(-r * 0.15, r * 0.15, -r, 0);
  ctx.quadraticCurveTo(-r * 0.15, -r * 0.15, 0, -r);
  ctx.fill();
}

function drawSnow(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
}

/** Đom đóm: chấm sáng có quầng mờ, không dùng shadowBlur vì nặng trên điện thoại. */
function drawFirefly(ctx: CanvasRenderingContext2D, r: number) {
  const alpha = ctx.globalAlpha;
  ctx.globalAlpha = alpha * 0.22;
  drawSnow(ctx, r * 3);
  ctx.globalAlpha = alpha;
  drawSnow(ctx, r);
}

function drawBubble(ctx: CanvasRenderingContext2D, r: number) {
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-r * 0.32, -r * 0.32, r * 0.18, 0, Math.PI * 2);
  ctx.fill();
}

const DRAW = {
  hearts: drawHeart,
  stars: drawStar,
  petals: drawPetal,
  snow: drawSnow,
  fireflies: drawFirefly,
  bubbles: drawBubble,
};

/**
 * Lớp hiệu ứng hạt nền (FR-15):
 * - Mỗi lúc tối đa 1 lớp, pointer-events-none nên không cản đọc hay bấm nút.
 * - Ít hạt hơn trên điện thoại (< 768px).
 * - Tạm dừng hoàn toàn khi tab ẩn (visibilitychange) và tắt khi prefers-reduced-motion.
 */
export function ParticleLayer({
  kind,
  intensity,
  color,
  dark = false,
}: {
  kind: WebParticleEffect;
  intensity: WebIntensity;
  color: string;
  /** Nền trang tối: tuyết và đom đóm đổi sang màu sáng hơn. */
  dark?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (kind === "none") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Thanh địa chỉ iOS/Android co giãn khi cuộn bắn rất nhiều sự kiện resize: gom về
    // 1 lần mỗi khung hình, vì mỗi lần gán canvas.width là cấp phát lại bộ nhớ đệm.
    let resizeRaf = 0;
    const onResize = () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        if (window.innerWidth !== width || window.innerHeight !== height) resize();
      });
    };

    const count = particleCount(intensity, width);
    const speed = SPEED_BY_INTENSITY[intensity];
    const motion = PARTICLE_MOTION[kind];
    const draw = DRAW[kind];
    const tint = particleColor(kind, color, dark);

    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * motion.drift * speed,
      vy: motion.vy(Math.random()) * speed,
      size: motion.size(Math.random()),
      rot: Math.random() * Math.PI * 2,
      // Bong bóng giữ nguyên hướng để đốm sáng luôn ở góc trên.
      vrot: kind === "bubbles" ? 0 : (Math.random() - 0.5) * 0.025,
      alpha: motion.alpha(Math.random()),
      phase: Math.random() * Math.PI * 2,
    }));

    let rafId = 0;
    let paused = document.hidden;

    const tick = (t: number) => {
      if (paused) return;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = tint;
      ctx.strokeStyle = tint;

      for (const p of particles) {
        p.x += p.vx + Math.sin(t * 0.001 + p.phase) * motion.sway;
        p.y += p.vy;
        p.rot += p.vrot;

        if (p.y > height + 20) {
          p.y = -20;
          p.x = Math.random() * width;
        } else if (p.y < -20) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }
        if (p.x > width + 20) p.x = -20;
        if (p.x < -20) p.x = width + 20;

        ctx.save();
        ctx.translate(p.x, p.y);
        if (kind !== "bubbles") ctx.rotate(p.rot);
        ctx.globalAlpha = motion.twinkle
          ? p.alpha * Math.max(0, 0.45 + 0.55 * Math.sin(t * motion.twinkle + p.phase))
          : p.alpha;
        draw(ctx, p.size);
        ctx.restore();
      }
      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      paused = document.hidden;
      if (paused) {
        cancelAnimationFrame(rafId);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (!paused) rafId = requestAnimationFrame(tick);
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRaf);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [kind, intensity, color, dark]);

  if (kind === "none") return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-dvh w-screen motion-reduce:hidden"
    >
      <canvas ref={canvasRef} className="size-full" />
    </div>
  );
}
