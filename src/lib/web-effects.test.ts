import { describe, expect, it } from "vitest";
import {
  WEB_CELEBRATE_EFFECTS,
  WEB_COUNTER_EFFECTS,
  WEB_GARLANDS,
  WEB_INTENSITIES,
  WEB_OPEN_EFFECTS,
  WEB_PARTICLE_EFFECTS,
  WEB_PHOTO_EFFECTS,
  WEB_TEXT_REVEALS,
} from "@/types/letter";
import { webStyleSchema } from "./validation";
import baseline from "./__fixtures__/web-styles-v1.json";
import {
  EFFECT_CATALOG,
  pickable,
  randomWebStyle,
  resolveWebStyle,
  WEB_THEME_LIST,
} from "./web-styles";

const ENUMS = {
  intensity: WEB_INTENSITIES,
  open: WEB_OPEN_EFFECTS,
  textReveal: WEB_TEXT_REVEALS,
  photo: WEB_PHOTO_EFFECTS,
  particle: WEB_PARTICLE_EFFECTS,
  counter: WEB_COUNTER_EFFECTS,
  celebrate: WEB_CELEBRATE_EFFECTS,
  garland: WEB_GARLANDS,
} as const;

describe("hiệu ứng đợt 2 (FR-20)", () => {
  it("AC-20.1: mọi giá trị enum có đúng một nhãn tiếng Việt trong danh mục", () => {
    for (const [key, values] of Object.entries(ENUMS)) {
      const options = EFFECT_CATALOG[key as keyof typeof ENUMS];
      expect(options.map((o) => o.id).sort(), key).toEqual([...values].sort());
      for (const option of options) expect(option.label.trim(), option.id).not.toBe("");
    }
  });

  it("đủ các giá trị đợt 2 đã chốt trong SRS", () => {
    expect(WEB_OPEN_EFFECTS).toContain("tear");
    expect(WEB_TEXT_REVEALS).toContain("fade");
    expect(WEB_PHOTO_EFFECTS).toContain("filmstrip");
    expect(WEB_PARTICLE_EFFECTS).toEqual(expect.arrayContaining(["snow", "fireflies", "bubbles"]));
    expect(WEB_COUNTER_EFFECTS).toContain("ring");
  });

  it("dữ liệu nhận mọi giá trị mới, kể cả giá trị chưa vẽ được", () => {
    const style = {
      theme: "pastel",
      intensity: "light",
      open: "tear",
      textReveal: "fade",
      photo: "filmstrip",
      particle: "fireflies",
      counter: "ring",
    };
    expect(webStyleSchema.safeParse(style).success).toBe(true);
  });

  it("giá trị chưa vẽ được không hiện để chọn; mở bằng xé mép đã dùng được", () => {
    expect(pickable(EFFECT_CATALOG.open).map((o) => o.id)).toContain("tear");
    for (const key of ["textReveal", "photo", "particle", "counter"] as const) {
      for (const option of pickable(EFFECT_CATALOG[key])) expect(option.ready).not.toBe(false);
    }
  });

  it("Ngẫu nhiên chỉ chọn giá trị dùng được và có chọn cả băng rôn", () => {
    const ready = (key: keyof typeof ENUMS) => pickable(EFFECT_CATALOG[key]).map((o) => o.id);
    for (let i = 0; i < 200; i++) {
      const style = randomWebStyle();
      expect(style.garland).toBeDefined();
      for (const key of Object.keys(ENUMS) as (keyof typeof ENUMS)[]) {
        const value = style[key];
        if (value !== undefined) expect(ready(key), key).toContain(value);
      }
    }
  });

  it("AC-20.8: thư cũ giải ra phong cách giống hệt trước khi thêm hiệu ứng mới", () => {
    for (const { style, resolved } of baseline as { style: never; resolved: unknown }[]) {
      expect(resolveWebStyle(style ?? undefined)).toEqual(resolved);
    }
    // Mặc định của các phong cách không đổi sang giá trị mới.
    for (const theme of WEB_THEME_LIST) {
      expect(["tear"]).not.toContain(theme.defaults.open);
    }
  });
});
