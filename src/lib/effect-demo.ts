import { isSectionEmpty, SECTION_LABELS } from "@/lib/web-section-info";
import type { WebSection, WebSectionType } from "@/types/letter";

/** Nhóm hiệu ứng xem thử được trong tab Phong cách (AC-20.6). */
export type DemoTarget =
  | "open"
  | "textReveal"
  | "photo"
  | "particle"
  | "counter"
  | "celebrate"
  | "garland";

export interface EffectDemo {
  target: DemoTarget;
  /** Tăng mỗi lần bấm Xem thử, để khung xem trước chạy lại. */
  nonce: number;
  /** Tăng khi cần dựng lại trang để hiệu ứng chạy từ đầu (pháo mừng thì không cần). */
  mount: number;
}

export const nextDemo = (previous: EffectDemo | undefined, target: DemoTarget): EffectDemo => ({
  target,
  nonce: (previous?.nonce ?? 0) + 1,
  mount: (previous?.mount ?? 0) + (target === "celebrate" ? 0 : 1),
});

/** Hiệu ứng chỉ thấy được trong một loại phần. */
export const DEMO_SECTION: Partial<Record<DemoTarget, WebSectionType>> = {
  textReveal: "hero",
  photo: "memories",
  counter: "counter",
};

/** Lý do chưa xem thử được, hoặc null nếu xem được. */
export function demoBlocker(
  target: DemoTarget,
  sections: readonly WebSection[] | undefined,
): string | null {
  const type = DEMO_SECTION[target];
  if (!type) return null;
  const ready = sections?.some((s) => {
    if (s.type !== type || !s.enabled || isSectionEmpty(s, false)) return false;
    // Hiệu ứng chữ chạy trên câu dẫn của phần Mở đầu.
    return s.type !== "hero" || s.lead.trim() !== "";
  });
  return ready ? null : `Hãy bật phần "${SECTION_LABELS[type]}" và điền nội dung để xem thử.`;
}

/** Người nhận bật giảm chuyển động sẽ thấy bản này (cột "Bản thay thế" của FR-20). */
export const REDUCED_MOTION_NOTE: Record<DemoTarget, string> = {
  open: "thư mở ngay khi bấm, không có chuyển động.",
  textReveal: "chữ hiện đầy đủ ngay.",
  photo: "ảnh đứng yên; dải phim thành lưới ảnh.",
  particle: "không có hạt nền.",
  counter: "con số cuối hiện ngay.",
  celebrate: "không bắn pháo mừng.",
  garland: "băng rôn đứng yên.",
};
