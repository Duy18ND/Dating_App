import { refreshSampleDates } from "@/lib/sample-dates";
import { createFromTemplate, findTemplate } from "@/lib/templates";
import { defaultWebSections } from "@/lib/web-defaults";
import { defaultWebStyle } from "@/lib/web-styles";
import type { PublicLetter } from "@/types/letter";

/** Đường dẫn tiếng Việt cho 4 mẫu mặc định; mẫu khác dùng đúng id trong thư viện. */
const ALIASES: Record<string, string> = {
  "to-tinh": "confession",
  "moi-cuoi": "wedding",
  "moi-an": "dinner",
  "sinh-nhat": "holiday",
};

const PREVIEW_EXPIRES_AT = "2099-12-31T00:00:00.000Z";

/** Trả id mẫu trong thư viện, hoặc null nếu đường dẫn không khớp mẫu nào. */
export function resolvePreviewTemplate(slug: string): string | null {
  const key = slug.toLowerCase();
  const id = ALIASES[key] ?? key;
  return findTemplate(id)?.id ?? null;
}

/**
 * Dữ liệu mẫu chạy hoàn toàn trên bộ nhớ cho /xem-thu/[mau]. 4 mẫu mặc định dùng nội dung đầy đủ
 * T-35; mẫu khác dùng đúng phong cách và các phần khai trong thư viện.
 * Truyền `now` (lúc có request) để dời ngày mẫu đã qua; bỏ trống thì kết quả cố định.
 */
export function buildPreviewLetter(id: string, now?: Date): PublicLetter {
  const template = findTemplate(id)!;
  const type = template.type;
  const payload = createFromTemplate(template.id);
  // Trong trình soạn giữ chỗ trống để người tạo điền; trang xem thử cần một câu hoàn chỉnh.
  const rsvp = payload.web_config.blocks.rsvp;
  if (rsvp) rsvp.locationName = rsvp.locationName.replace("Trung tâm Tiệc cưới (Tên địa điểm)", "Sảnh tiệc Hoa Mai");
  const letter: PublicLetter = {
    ...payload,
    slug: `xemthu-${template.id}`,
    // Hằng số: Cache Components cấm Date.now() khi prerender. Bản xem thử không hiện hạn xóa.
    expires_at: PREVIEW_EXPIRES_AT,
    web_config: {
      ...payload.web_config,
      recipientName: type === "wedding" ? "Bạn thân mến" : "Minh Anh",
      senderName: type === "wedding" ? "Cô dâu & Chú rể" : "Người gửi bí mật",
      style: template.style ?? defaultWebStyle(type),
      sections: template.sections ?? defaultWebSections(type, "preview"),
    },
  };
  return now ? refreshSampleDates(letter, now) : letter;
}
