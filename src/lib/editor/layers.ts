import { findIcon } from "@/lib/icons";
import { MEMES } from "@/lib/stickers";
import type { CanvasElement } from "@/types/letter";

const MAX_SNIPPET = 28;

/** Tên một dòng trong danh sách "Các lớp": loại phần tử và vài chữ đầu để phân biệt (AC-18.9). */
export function layerLabel(element: CanvasElement): string {
  switch (element.type) {
    case "text": {
      const text = (element.text ?? "").replace(/\s+/g, " ").trim();
      if (!text) return "Chữ: (trống)";
      return `Chữ: ${text.length > MAX_SNIPPET ? `${text.slice(0, MAX_SNIPPET)}…` : text}`;
    }
    case "image":
      return "Ảnh";
    case "sticker_img": {
      const meme = MEMES.find((m) => m.src === element.src);
      return meme ? `Sticker: ${meme.label}` : "Sticker";
    }
    case "svg_icon": {
      const icon = findIcon(element.iconId);
      return icon ? `Icon: ${icon.label}` : "Icon";
    }
    case "handwriting":
      return "Nét vẽ tay";
    case "lined_area":
      return "Vùng dòng kẻ";
    case "qr_code":
      return "Mã QR";
  }
}
