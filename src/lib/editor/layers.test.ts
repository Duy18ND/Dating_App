import { describe, expect, it } from "vitest";
import type { CanvasElement } from "@/types/letter";
import { layerLabel } from "./layers";

const el = (patch: Partial<CanvasElement>): CanvasElement => ({
  id: "a",
  type: "text",
  x: 0,
  y: 0,
  rotation: 0,
  zIndex: 0,
  ...patch,
});

describe("layerLabel", () => {
  it("chữ: gộp xuống dòng và cắt bớt câu dài", () => {
    expect(layerLabel(el({ text: "Gửi cậu\nmột điều" }))).toBe("Chữ: Gửi cậu một điều");
    expect(layerLabel(el({ text: "a".repeat(60) }))).toBe(`Chữ: ${"a".repeat(28)}…`);
  });

  it("chữ trống và loại không rõ nguồn vẫn có tên", () => {
    expect(layerLabel(el({ text: "  " }))).toBe("Chữ: (trống)");
    expect(layerLabel(el({ type: "sticker_img", src: "/khac.webp" }))).toBe("Sticker");
    expect(layerLabel(el({ type: "qr_code" }))).toBe("Mã QR");
  });
});
