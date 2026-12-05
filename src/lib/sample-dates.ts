import { parseLocalDate } from "@/lib/local-date";
import { FACE_IDS, type CanvasElement, type FaceId, type LetterPayload } from "@/types/letter";

/** Ngày ghi sẵn trong dữ liệu mẫu (templates.ts, template-variants.ts, web-defaults.ts). */
export const SAMPLE_WEDDING_DATE = "2027-01-10";
export const SAMPLE_DINNER_DATE = "2026-12-05";
export const SAMPLE_TET_DATE = "2027-02-06";

/** Mùng 1 Tết âm lịch theo giờ Việt Nam (2030 lệch một ngày so với lịch Trung Quốc). */
const TET_DATES = [
  SAMPLE_TET_DATE,
  "2028-01-26",
  "2029-02-13",
  "2030-02-02",
  "2031-01-23",
  "2032-02-11",
  "2033-01-31",
  "2034-02-19",
  "2035-02-08",
];

const SUNDAY = 0;
const SATURDAY = 6;

const pad2 = (n: number) => String(n).padStart(2, "0");
const toIso = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const addDays = (d: Date, days: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);

/** Giữ ngày mẫu nếu còn cách ít nhất `minDays`; không thì lấy thứ `weekday` đầu tiên sau `leadDays`. */
function upcoming(
  sample: string,
  now: Date,
  { minDays, leadDays, weekday }: { minDays: number; leadDays: number; weekday: number },
): string {
  if (parseLocalDate(sample)! >= addDays(now, minDays)) return sample;
  const from = addDays(now, leadDays);
  return toIso(addDays(from, (weekday - from.getDay() + 7) % 7));
}

/** "2027-01-10" thành các cách viết đang dùng trên mặt thiệp. */
function printedForms(iso: string): string[] {
  const [y, m, d] = iso.split("-");
  return [`${d}.${m}.${y}`, `${d} . ${m} . ${y}`];
}

/**
 * Dời các ngày mẫu đã tới hoặc sắp tới (đếm ngược, RSVP, chữ in trên thiệp) để thư tạo từ mẫu
 * không hiện "còn 0 ngày". Chỉ dùng cho thư vừa dựng từ mẫu, không dùng cho thư người dùng đã lưu.
 */
export function refreshSampleDates<T extends LetterPayload>(letter: T, now: Date): T {
  const wedding = upcoming(SAMPLE_WEDDING_DATE, now, { minDays: 14, leadDays: 60, weekday: SUNDAY });
  const dinner = upcoming(SAMPLE_DINNER_DATE, now, { minDays: 2, leadDays: 3, weekday: SATURDAY });
  const tet = TET_DATES.find((date) => date >= toIso(now));
  const replacements: Record<string, string | undefined> = {
    [SAMPLE_WEDDING_DATE]: wedding,
    [SAMPLE_DINNER_DATE]: dinner,
    [SAMPLE_TET_DATE]: tet,
  };

  const next = structuredClone(letter);
  next.web_config.sections = next.web_config.sections?.map((section) => {
    if (section.type !== "counter" || section.mode !== "until") return section;
    if (!(section.date in replacements)) return section;
    const date = replacements[section.date];
    // Hết bảng ngày Tết thì ẩn bộ đếm thay vì đếm tới một ngày đã qua.
    return date ? { ...section, date } : { ...section, enabled: false };
  });

  if (next.template_type !== "wedding" || wedding === SAMPLE_WEDDING_DATE) return next;
  const rsvp = next.web_config.blocks.rsvp;
  if (rsvp) rsvp.eventDate = rsvp.eventDate.replace(SAMPLE_WEDDING_DATE, wedding);
  const fresh = printedForms(wedding);
  const reprint = (element: CanvasElement): CanvasElement => {
    if (element.type !== "text" || !element.text) return element;
    const text = printedForms(SAMPLE_WEDDING_DATE).reduce(
      (value, old, i) => value.replaceAll(old, fresh[i]),
      element.text,
    );
    return { ...element, text };
  };
  FACE_IDS.forEach((face: FaceId) => {
    const side = next.canvas_data.faces[face];
    side.elements = side.elements.map(reprint);
  });
  return next;
}
