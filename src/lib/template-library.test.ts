import { describe, expect, it } from "vitest";
import { findIcon } from "@/lib/icons";
import { PRINT_CONFIG } from "@/lib/print-config";
import { isScannableColor, quietZone } from "@/lib/render/qr";
import { TEXT_DEFAULTS } from "@/lib/render/text";
import { findPlaceholders } from "@/lib/placeholders";
import { buildPreviewLetter } from "@/lib/preview-samples";
import { MEMES } from "@/lib/stickers";
import { collectUserImageUrls, letterPayloadSchema } from "@/lib/validation";
import { FACE_IDS, TEMPLATE_TYPES } from "@/types/letter";
import baseline from "./__fixtures__/templates-v1.json";
import {
  createFromTemplate,
  createReadyLetterFromTemplate,
  filterTemplates,
  filterTemplatesByTopic,
  findTemplate,
  groupedTemplates,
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

  it("thư viện có 15 mẫu (gồm 4 mẫu Noel & Tết); lọc theo dịp, mẫu mặc định đứng đầu", () => {
    expect(filterTemplates("all")).toHaveLength(15);
    expect(filterTemplatesByTopic("seasonal")).toHaveLength(4);
    const groups = groupedTemplates();
    expect(groups[0].id).toBe("seasonal");
    expect(groups.reduce((sum, g) => sum + g.templates.length, 0)).toBe(TEMPLATE_LIBRARY.length);
    for (const type of TEMPLATE_TYPES) {
      const list = filterTemplates(type);
      expect(list.length).toBeGreaterThanOrEqual(3);
      expect(list.every((t) => t.type === type)).toBe(true);
      expect(list[0].id).toBe(type);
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

      // Mọi phần tử nằm trong lề an toàn; chiều cao chữ ước lượng theo số dòng viết sẵn.
      const { width: W, height: H, safeMarginPx: M } = PRINT_CONFIG.CANVAS;
      for (const el of FACE_IDS.flatMap((face) => faces[face].elements)) {
        const pad = el.type === "qr_code" ? quietZone(el.width!) : 0;
        const height =
          el.height ?? (el.text?.split("\n").length ?? 1) * el.fontSize! * TEXT_DEFAULTS.lineHeight;
        expect(el.x - pad, el.id).toBeGreaterThanOrEqual(M);
        expect(el.y - pad, el.id).toBeGreaterThanOrEqual(M);
        expect(el.x + el.width! + pad, el.id).toBeLessThanOrEqual(W - M);
        expect(el.y + height + pad, el.id).toBeLessThanOrEqual(H - M);
        if (el.type === "qr_code") expect(isScannableColor(el.fill!), el.id).toBe(true);
        if (el.type === "svg_icon") expect(findIcon(el.iconId), el.iconId).toBeDefined();
      }
    },
  );

  it.each(TEMPLATE_LIBRARY.map((t) => t.id))(
    "%s: bật khối tương tác nào thì trang web có phần để người nhận thấy khối đó",
    (id) => {
      for (const letter of [
        createFromTemplate(id),
        createReadyLetterFromTemplate(id),
        buildPreviewLetter(id),
      ]) {
        const blocks = Object.values(letter.web_config.blocks);
        expect(blocks.some((block) => block?.enabled)).toBe(true);
        const sections = letter.web_config.sections ?? [];
        expect(sections.some((s) => s.type === "interact" && s.enabled)).toBe(true);
      }
    },
  );

  it.each(TEMPLATE_LIBRARY.map((t) => t.id))(
    "xem thử %s: trang công khai không còn chữ giữ chỗ",
    (id) => {
      // Trang xem thử chỉ hiện trang web và khối tương tác, không hiện mặt thiệp.
      const web = findPlaceholders(buildPreviewLetter(id)).filter(
        (hit) => hit.area === "Trang web" || hit.area === "Câu hỏi & Tương tác",
      );
      expect(web).toEqual([]);
    },
  );

  it.each(TEMPLATE_LIBRARY.map((t) => t.id))(
    "createReadyLetterFromTemplate %s: điền sẵn nội dung trang web hoàn chỉnh, hợp lệ, không có ngoặc vuông [...]",
    (id) => {
      const payload = createReadyLetterFromTemplate(id);
      expect(letterPayloadSchema.safeParse(payload).error?.issues).toBeUndefined();
      const sections = payload.web_config.sections ?? [];
      const hero = sections.find((s) => s.type === "hero");
      const ending = sections.find((s) => s.type === "ending");
      expect(hero?.enabled).toBe(true);
      expect(hero?.type === "hero" && hero.lead.trim().length > 10).toBe(true);
      expect(ending?.enabled).toBe(true);
      expect(ending?.type === "ending" && ending.text.trim().length > 10).toBe(true);
      // Nội dung chữ bật sẵn không chứa ngoặc vuông mẫu [...]
      const texts = sections
        .filter((s) => s.enabled)
        .flatMap((s) =>
          Object.values(s).flatMap((v) =>
            typeof v === "string"
              ? [v]
              : Array.isArray(v)
                ? v.filter((item): item is string => typeof item === "string")
                : [],
          ),
        );
      for (const text of texts) expect(text).not.toMatch(/\[[^\]]+\]/);
    },
  );
});
