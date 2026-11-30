import { describe, expect, it } from "vitest";
import { WEB_INTENSITIES, WEB_PARTICLE_EFFECTS } from "@/types/letter";
import { COUNT_BY_INTENSITY, PARTICLE_MOTION, particleColor, particleCount } from "./particles";

describe("hạt nền", () => {
  it("AC-20.1: mọi loại hạt trong dữ liệu đều có cách chuyển động", () => {
    const visible = WEB_PARTICLE_EFFECTS.filter((k) => k !== "none");
    expect(Object.keys(PARTICLE_MOTION).sort()).toEqual([...visible].sort());
  });

  it("AC-20.4: số hạt mỗi mức giữ như trước, điện thoại ít hơn máy tính", () => {
    expect(COUNT_BY_INTENSITY).toEqual({
      light: { mobile: 8, desktop: 14 },
      medium: { mobile: 14, desktop: 24 },
      rich: { mobile: 22, desktop: 38 },
    });
    for (const level of WEB_INTENSITIES) {
      expect(particleCount(level, 390)).toBeLessThan(particleCount(level, 1366));
    }
  });

  it("tuyết và đom đóm đổi màu theo nền để nhìn thấy được; loại khác dùng màu nhấn", () => {
    expect(particleColor("snow", "#123456", true)).not.toBe(particleColor("snow", "#123456", false));
    expect(particleColor("fireflies", "#123456", true)).not.toBe("#123456");
    expect(particleColor("bubbles", "#123456", false)).toBe("#123456");
  });

  it("tim và bong bóng bay lên, tuyết và cánh hoa rơi xuống", () => {
    expect(PARTICLE_MOTION.hearts.vy(0.5)).toBeLessThan(0);
    expect(PARTICLE_MOTION.bubbles.vy(0.5)).toBeLessThan(0);
    expect(PARTICLE_MOTION.snow.vy(0.5)).toBeGreaterThan(0);
    expect(PARTICLE_MOTION.petals.vy(0.5)).toBeGreaterThan(0);
  });
});
