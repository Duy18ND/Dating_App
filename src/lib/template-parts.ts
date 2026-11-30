import type { FontName } from "@/lib/font-names";
import { PRINT_CONFIG } from "@/lib/print-config";
import { STICKER_SIZE_PX } from "@/lib/stickers";
import type { BackgroundConfig, CanvasElement } from "@/types/letter";

// Hàm dựng phần tử dùng chung cho mọi mẫu thiệp. Mỗi mặt là canvas 1760 x 1240, lề an toàn 84 px.
const { width: W, safeMarginPx: M } = PRINT_CONFIG.CANVAS;
const CONTENT_W = W - M * 2;

export type Draft = Omit<CanvasElement, "id" | "zIndex" | "rotation"> & { rotation?: number };

const DEFAULT_TEXT_BOX: { x: number; width: number; align?: "left" | "center" | "right" } = {
  x: M,
  width: CONTENT_W,
};

export const text = (
  y: number,
  content: string,
  fontSize: number,
  fontFamily: FontName,
  fill = "#2B2623",
  box: { x: number; width: number; align?: "left" | "center" | "right" } = DEFAULT_TEXT_BOX,
): Draft => ({
  type: "text",
  y,
  text: content,
  fontSize,
  fontFamily,
  fill,
  align: box.align ?? "center",
  x: box.x,
  width: box.width,
});

export const icon = (iconId: string, x: number, y: number, size: number, fill: string): Draft => ({
  type: "svg_icon",
  iconId,
  x,
  y,
  width: size,
  height: size,
  fill,
});

export const sticker = (id: string, x: number, y: number, size: number, rotation = 0): Draft => ({
  type: "sticker_img",
  src: `/stickers/memes/${id}.webp`,
  x,
  y,
  width: Math.min(size, STICKER_SIZE_PX),
  height: Math.min(size, STICKER_SIZE_PX),
  rotation,
});

export const qr = (x: number, y: number, size: number, fill: string, iconId?: string): Draft => ({
  type: "qr_code",
  x,
  y,
  width: size,
  height: size,
  fill,
  iconId,
});

export const linedArea = (
  x: number,
  y: number,
  width: number,
  height: number,
  fill = "#7A7067",
): Draft => ({
  type: "lined_area",
  lineStyle: "ruled",
  x,
  y,
  width,
  height,
  fill,
});

/** Khối ký tên đồng nhất ở góc dưới phải cho mặt sau của cả 4 mẫu (font chữ ký Dancing Script). */
export const signatureBlock = (primaryFill: string, mutedFill = "#7A7067"): Draft[] => [
  text(970, "Ký tên,", 52, "Dancing Script", mutedFill, {
    x: 1020,
    width: 620,
    align: "right",
  }),
  text(1042, "— Tên của bạn", 66, "Dancing Script", primaryFill, {
    x: 1020,
    width: 620,
    align: "right",
  }),
];

export interface FaceDraft {
  background: BackgroundConfig;
  elements: Draft[];
}
