import type { EffectDemo } from "@/lib/effect-demo";
import type { PublicLetter } from "@/types/letter";

// Giao tiếp giữa trình soạn và iframe xem trước (/editor/xem-truoc). iframe cho viewport thật
// nên breakpoint, dvh, safe-area chạy đúng như trên điện thoại hay PC (FR-16).

export const PREVIEW_PATH = "/editor/xem-truoc";

export type ToPreview = {
  source: "pls-editor";
  letter: PublicLetter;
  /** Phần đang sửa: iframe cuộn tới đó khi giá trị đổi. */
  focusId: string | null;
  /** Đổi giá trị để cuộn lại tới focusId dù id không đổi (đóng bảng sửa trên điện thoại). */
  focusSeq?: number;
  /** 0: hiện luôn trang đã mở. Tăng lên: đóng phong bì lại để xem cách mở thư. */
  replay: number;
  /** true: tương tác như người nhận (Bấm thử). false: bấm vào phần chỉ để chọn phần đó. */
  interactive?: boolean;
  /** Người tạo vừa bấm "Xem thử" một hiệu ứng (AC-20.6). */
  demo?: EffectDemo;
};

export type FromPreview =
  | { source: "pls-preview"; type: "ready" }
  /** Người soạn bấm vào một phần trong khung xem trước: mở ô sửa phần đó. */
  | { source: "pls-preview"; type: "select"; sectionId: string };

/**
 * Đọc id phần trong tin "select" của iframe. Chỉ nhận id có thật trong danh sách phần,
 * mọi dữ liệu khác bị bỏ qua (AC-19.9). Gọi sau isBridgeMessage.
 */
export function selectedSectionId(data: unknown, sectionIds: readonly string[]): string | null {
  const message = data as { type?: unknown; sectionId?: unknown } | null;
  if (message?.type !== "select" || typeof message.sectionId !== "string") return null;
  return sectionIds.includes(message.sectionId) ? message.sectionId : null;
}

/** Chỉ nhận tin cùng origin, từ đúng cửa sổ mong đợi. */
export function isBridgeMessage(
  event: { origin: string; source: unknown; data: unknown },
  expected: { origin: string; source: unknown; tag: (ToPreview | FromPreview)["source"] },
): boolean {
  return (
    event.origin === expected.origin &&
    !!expected.source &&
    event.source === expected.source &&
    (event.data as { source?: unknown } | null)?.source === expected.tag
  );
}
