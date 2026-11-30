import { describe, expect, it } from "vitest";
import { PRINT_CONFIG } from "@/lib/print-config";
import { MEMES } from "@/lib/stickers";
import { collectUserImageUrls, letterPayloadSchema } from "@/lib/validation";
import { FACE_IDS, TEMPLATE_TYPES } from "@/types/letter";
import baseline from "./__fixtures__/templates-v1.json";
import {
  createFromTemplate,
  findTemplate,
  TEMPLATE_LIBRARY,
  TEMPLATES,
  templatesFor,
} from "./templates";

const STICKER_SRCS = new Set(MEMES.map((m) => m.src));

describe("thư viện mẫu (FR-21)", () => {
  it("id không trùng; mỗi dịp đúng một mẫu mặc định, có id trùng tên dịp", () => {
    const ids = TEMPLATE_LIBRARY.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const type of TEMPLATE_TYPES) {
      const defaults = TEMPLATE_LIBRARY.filter((t) => t.type === type && t.isDefault);
      expect(defaults.map((t) => t.id)).toEqual([type]);
      expect(templatesFor(type)[0].id).toBe(type);
    }
    expect(TEMPLATES.map((t) => t.type)).toEqual([...TEMPLATE_TYPES]);
  });

  it("AC-21.2: 4 mẫu mặc định tạo ra đúng như trước khi đổi cấu trúc", () => {
    for (const type of TEMPLATE_TYPES) {
      expect(createFromTemplate(type), type).toEqual(
        (baseline as Record<string, unknown>)[type],
      );
    }
  });

  it("tìm theo id mẫu hoặc tên dịp; id lạ thì báo lỗi", () => {
    expect(findTemplate("wedding")?.id).toBe("wedding");
    expect(findTemplate("khong-co")).toBeUndefined();
    expect(() => createFromTemplate("khong-co")).toThrow();
  });

  it.each(TEMPLATE_LIBRARY.map((t) => t.id))(
    "AC-21.1 %s: hợp lệ, QR đủ lớn, sticker trong kho, không có ảnh tải lên",
    (id) => {
      const payload = createFromTemplate(id);
      expect(letterPayloadSchema.safeParse(payload).error?.issues).toBeUndefined();
      expect(payload.template_type).toBe(findTemplate(id)!.type);

      const { faces } = payload.canvas_data;
      const codes = faces.inside.elements.filter((el) => el.type === "qr_code");
      expect(codes).toHaveLength(1);
      expect(codes[0].width).toBeGreaterThanOrEqual(PRINT_CONFIG.CANVAS.minQrPx);
      expect(faces.front.elements.some((el) => el.type === "qr_code")).toBe(false);

      for (const el of FACE_IDS.flatMap((face) => faces[face].elements)) {
        if (el.type === "text") {
          expect(el.fontSize, el.id).toBeGreaterThanOrEqual(PRINT_CONFIG.CANVAS.minFontPx);
        }
        if (el.type === "sticker_img") expect(STICKER_SRCS.has(el.src!), el.src).toBe(true);
      }
      expect(collectUserImageUrls(payload.canvas_data, payload.web_config)).toEqual([]);
    },
  );
});
