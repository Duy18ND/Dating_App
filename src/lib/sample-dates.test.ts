import { describe, expect, it } from "vitest";
import { parseLocalDate } from "@/lib/local-date";
import { buildPreviewLetter } from "@/lib/preview-samples";
import { createFromTemplate, createReadyLetterFromTemplate, TEMPLATE_LIBRARY } from "@/lib/templates";
import { letterPayloadSchema } from "@/lib/validation";
import type { LetterPayload } from "@/types/letter";

const counterDates = (letter: LetterPayload) =>
  (letter.web_config.sections ?? []).flatMap((s) =>
    s.type === "counter" && s.enabled && s.mode === "until" ? [s.date] : [],
  );

describe("ngày mẫu dời theo ngày tạo thư", () => {
  it("mẫu mời ăn: đếm tới thứ Bảy sắp tới, không phải hôm nay", () => {
    const letter = createReadyLetterFromTemplate("dinner", new Date(2026, 11, 5, 23, 0));
    expect(counterDates(letter)).toEqual(["2026-12-12"]);
  });

  it("mẫu cưới: giữ ngày mẫu khi còn xa", () => {
    const now = new Date(2026, 11, 5);
    expect(counterDates(createReadyLetterFromTemplate("wedding", now))).toEqual(["2027-01-10"]);
  });

  it("mẫu cưới: gần tới thì dời đồng bộ đếm ngược, RSVP và chữ in", () => {
    const letter = createReadyLetterFromTemplate("wedding", new Date(2027, 0, 1));
    expect(counterDates(letter)).toEqual(["2027-03-07"]);
    expect(letter.web_config.blocks.rsvp?.eventDate).toBe("2027-03-07T17:30");
    expect(JSON.stringify(letter.canvas_data)).toContain("07.03.2027");
  });

  it("mẫu Tết: qua Tết thì đếm tới Tết năm sau, hết bảng thì ẩn bộ đếm", () => {
    const next = createReadyLetterFromTemplate("holiday-tet-red", new Date(2027, 1, 7));
    expect(counterDates(next)).toEqual(["2028-01-26"]);
    const far = createReadyLetterFromTemplate("holiday-tet-red", new Date(2040, 0, 1));
    expect(counterDates(far)).toEqual([]);
  });

  it.each(TEMPLATE_LIBRARY.map((t) => t.id))(
    "%s: vài năm sau vẫn không còn ngày đã qua, thư và bản xem thử hợp lệ",
    (id) => {
      const now = new Date(2029, 5, 15);
      for (const letter of [createReadyLetterFromTemplate(id, now), buildPreviewLetter(id, now)]) {
        for (const date of counterDates(letter)) {
          expect(parseLocalDate(date)!.getTime(), date).toBeGreaterThan(now.getTime());
        }
        const rsvp = letter.web_config.blocks.rsvp;
        if (rsvp?.enabled) expect(Date.parse(rsvp.eventDate)).toBeGreaterThan(now.getTime());
        expect(JSON.stringify(letter.canvas_data)).not.toMatch(/10 ?\. ?01 ?\. ?2027/);
      }
      const { canvas_data, web_config, template_type, title } = createReadyLetterFromTemplate(id, now);
      const payload = { canvas_data, web_config, template_type, title };
      expect(letterPayloadSchema.safeParse(payload).error?.issues).toBeUndefined();
    },
  );

  it("không đổi kết quả của createFromTemplate và bản xem thử khi không truyền ngày", () => {
    expect(createFromTemplate("wedding").web_config.blocks.rsvp?.eventDate).toBe("2027-01-10T17:30");
    expect(counterDates(buildPreviewLetter("dinner"))).toEqual(["2026-12-05"]);
  });
});
