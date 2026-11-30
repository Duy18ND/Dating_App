import type { WebIntensity, WebParticleEffect } from "@/types/letter";

export type VisibleParticle = Exclude<WebParticleEffect, "none">;

/** Số hạt mỗi mức, dùng chung cho mọi loại: loại mới không được nhiều hơn loại cũ (AC-20.4). */
export const COUNT_BY_INTENSITY: Record<WebIntensity, { mobile: number; desktop: number }> = {
  light: { mobile: 8, desktop: 14 },
  medium: { mobile: 14, desktop: 24 },
  rich: { mobile: 22, desktop: 38 },
};

export const particleCount = (intensity: WebIntensity, width: number): number =>
  COUNT_BY_INTENSITY[intensity][width < 768 ? "mobile" : "desktop"];

interface Motion {
  /** Vận tốc dọc (px mỗi khung hình); âm là bay lên. */
  vy: (random: number) => number;
  /** Vận tốc ngang tối đa. */
  drift: number;
  /** Biên độ lắc ngang theo hình sin. */
  sway: number;
  size: (random: number) => number;
  alpha: (random: number) => number;
  /** Tốc độ nhấp nháy; 0 là sáng đều. */
  twinkle: number;
}

export const PARTICLE_MOTION: Record<VisibleParticle, Motion> = {
  hearts: {
    vy: (r) => -(0.35 + r * 0.55),
    drift: 0.45,
    sway: 0.28,
    size: (r) => 6 + r * 6,
    alpha: (r) => 0.22 + r * 0.35,
    twinkle: 0,
  },
  stars: {
    vy: (r) => (r - 0.5) * 0.15,
    drift: 0.45,
    sway: 0.28,
    size: (r) => 3 + r * 4.5,
    alpha: (r) => 0.22 + r * 0.35,
    twinkle: 0.0025,
  },
  petals: {
    vy: (r) => 0.4 + r * 0.65,
    drift: 0.45,
    sway: 0.28,
    size: (r) => 6 + r * 6,
    alpha: (r) => 0.22 + r * 0.35,
    twinkle: 0,
  },
  snow: {
    vy: (r) => 0.35 + r * 0.55,
    drift: 0.25,
    sway: 0.35,
    size: (r) => 2 + r * 3,
    alpha: (r) => 0.5 + r * 0.4,
    twinkle: 0,
  },
  fireflies: {
    vy: (r) => (r - 0.5) * 0.35,
    drift: 0.5,
    sway: 0.45,
    size: (r) => 2 + r * 2,
    alpha: (r) => 0.55 + r * 0.45,
    twinkle: 0.002,
  },
  bubbles: {
    vy: (r) => -(0.25 + r * 0.5),
    drift: 0.2,
    sway: 0.4,
    size: (r) => 5 + r * 9,
    alpha: (r) => 0.3 + r * 0.3,
    twinkle: 0,
  },
};

/** Màu riêng cho loại hạt không dùng màu nhấn; chọn theo nền sáng hay tối để còn nhìn thấy. */
export function particleColor(kind: VisibleParticle, accent: string, darkBackground: boolean): string {
  if (kind === "snow") return darkBackground ? "#FFFFFF" : "#7FA6CC";
  if (kind === "fireflies") return darkBackground ? "#F4E27A" : "#C79A1B";
  return accent;
}
