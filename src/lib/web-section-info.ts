// Phần nhẹ của web-sections cho trang người nhận: không kéo theo zod hay nanoid (T-67).
import type { WebSection, WebSectionType } from "@/types/letter";

export const SECTION_LABELS: Record<WebSectionType, string> = {
  hero: "Mở đầu",
  first_day: "Ngày đầu tiên",
  memories: "Kỷ niệm",
  photobooth: "Dải ảnh Photobooth",
  scratch: "Thẻ cào bí mật",
  reasons: "Điều mình thích ở bạn",
  counter: "Con số",
  message: "Lời bày tỏ / Lời chúc",
  interact: "Câu hỏi & Tương tác",
  ending: "Lời kết",
  board: "Khung tự do (Canva)",
};

/** Phần bật nhưng để trống thì tự ẩn trên trang người nhận (FR-10). */
export function isSectionEmpty(section: WebSection, hasBlocks: boolean): boolean {
  switch (section.type) {
    case "hero":
      return !section.lead.trim() && !section.image;
    case "first_day":
      return !section.text.trim() && !section.image;
    case "memories":
      return section.items.every((item) => !item.caption.trim() && !item.image);
    case "photobooth":
      return section.photos.length === 0;
    case "scratch":
      return !section.secret.trim();
    case "reasons":
      return section.items.every((item) => !item.trim());
    case "counter":
      return !section.date.trim() && !section.label.trim();
    case "message":
      return !section.title.trim() && !section.body.trim();
    case "interact":
      return !hasBlocks;
    case "ending":
      return !section.text.trim() && !section.signature?.trim();
    case "board":
      return section.elements.length === 0 && section.background.type !== "image";
  }
}
