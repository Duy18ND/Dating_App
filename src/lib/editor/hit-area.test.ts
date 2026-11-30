import { describe, expect, it } from "vitest";
import type { CanvasElement } from "@/types/letter";
import { elementSize, pickByTouch, touchHitBox } from "./hit-area";

const el = (patch: Partial<CanvasElement>): CanvasElement => ({
  id: "a",
  type: "svg_icon",
  x: 100,
  y: 100,
  width: 60,
  height: 60,
  rotation: 0,
  zIndex: 0,
  ...patch,
});

describe("touchHitBox", () => {
  it("nới phần tử nhỏ cho đủ 44 px CSS, đều quanh tâm", () => {
    // scale 0.2: 44 px CSS = 220 đơn vị logic.
    expect(touchHitBox(60, 60, 0.2)).toEqual({ x: -80, y: -80, width: 220, height: 220 });
  });

  it("chỉ nới chiều còn thiếu", () => {
    const box = touchHitBox(800, 58, 0.2);
    expect(box.width).toBe(800);
    expect(box.x).toBe(0);
    expect(box.height).toBeCloseTo(220);
  });

  it("phần tử đã đủ lớn giữ nguyên", () => {
    expect(touchHitBox(400, 400, 0.5)).toEqual({ x: 0, y: 0, width: 400, height: 400 });
  });
});

describe("elementSize", () => {
  it("chữ cao theo số dòng", () => {
    const size = elementSize(el({ type: "text", text: "a\nb", fontSize: 50, width: 500 }));
    expect(size.width).toBe(500);
    expect(size.height).toBeGreaterThan(100);
  });

  it("nét vẽ lấy theo điểm xa nhất cộng độ dày", () => {
    expect(elementSize(el({ type: "handwriting", points: [0, 0, 30, 10], strokeWidth: 4 }))).toEqual({
      width: 34,
      height: 14,
    });
  });
});

describe("pickByTouch", () => {
  it("chạm gần phần tử nhỏ vẫn chọn được", () => {
    // Tâm (130, 130); chạm lệch 90 đơn vị, vẫn trong vùng 220 x 220.
    expect(pickByTouch([el({})], { x: 220, y: 130 }, 0.2)).toBe("a");
  });

  it("chạm quá xa thì không chọn", () => {
    expect(pickByTouch([el({})], { x: 400, y: 130 }, 0.2)).toBeNull();
  });

  it("vùng chồng nhau thì phần tử nằm trên được chọn", () => {
    const below = el({ id: "below", zIndex: 1 });
    const above = el({ id: "above", x: 160, zIndex: 2 });
    expect(pickByTouch([below, above], { x: 175, y: 130 }, 0.2)).toBe("above");
  });

  it("tính theo góc xoay của phần tử", () => {
    const bar = el({ id: "bar", width: 1000, height: 10, rotation: 90 });
    // Xoay 90 độ quanh (100, 100): thanh nằm dọc xuống dưới.
    expect(pickByTouch([bar], { x: 95, y: 900 }, 1)).toBe("bar");
    expect(pickByTouch([bar], { x: 900, y: 105 }, 1)).toBeNull();
  });
});
