import { PRINT_CONFIG } from "@/lib/print-config";
import { TEXT_DEFAULTS } from "@/lib/render/text";
import type { CanvasElement } from "@/types/letter";

/** Vùng chạm tối thiểu trên màn hình cảm ứng, đơn vị px CSS (AC-18.5). */
export const MIN_TOUCH_PX = 44;

/**
 * Phải dời ngón/chuột quá số px này mới tính là kéo; ít hơn chỉ là chạm để chọn (AC-18.6).
 * Chốt lại con số sau khi thử máy thật.
 */
export const DRAG_THRESHOLD_PX = { touch: 8, mouse: 3 } as const;

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Kích thước khung của phần tử theo tọa độ logic, chưa xoay. */
export function elementSize(element: CanvasElement): { width: number; height: number } {
  switch (element.type) {
    case "text": {
      const fontSize = element.fontSize ?? TEXT_DEFAULTS.fontSize;
      const lines = (element.text ?? "").split("\n").length;
      return {
        width: element.width ?? TEXT_DEFAULTS.width,
        height: fontSize * TEXT_DEFAULTS.lineHeight * lines,
      };
    }
    case "handwriting": {
      const points = element.points ?? [];
      const pad = element.strokeWidth ?? 4;
      let width = 0;
      let height = 0;
      for (let i = 0; i < points.length; i += 2) {
        width = Math.max(width, points[i]);
        height = Math.max(height, points[i + 1] ?? 0);
      }
      return { width: width + pad, height: height + pad };
    }
    case "qr_code": {
      const size = element.width ?? PRINT_CONFIG.CANVAS.defaultQrPx;
      return { width: size, height: size };
    }
    default:
      return { width: element.width ?? 0, height: element.height ?? element.width ?? 0 };
  }
}

/**
 * Vùng bắt chạm (tọa độ cục bộ của phần tử), nới đều quanh tâm cho tới khi hiển thị
 * đủ `minPx` px CSS ở hệ số `scale`. Không nới chiều đã đủ lớn.
 */
export function touchHitBox(
  width: number,
  height: number,
  scale: number,
  minPx: number = MIN_TOUCH_PX,
): Box {
  const min = scale > 0 ? minPx / scale : 0;
  const w = Math.max(width, min);
  const h = Math.max(height, min);
  return { x: (width - w) / 2, y: (height - h) / 2, width: w, height: h };
}

/** Đổi một điểm của canvas về hệ tọa độ cục bộ của phần tử (gốc x, y; đã xoay). */
function toLocal(element: CanvasElement, point: { x: number; y: number }) {
  const dx = point.x - element.x;
  const dy = point.y - element.y;
  const angle = (-element.rotation * Math.PI) / 180;
  return {
    x: dx * Math.cos(angle) - dy * Math.sin(angle),
    y: dx * Math.sin(angle) + dy * Math.cos(angle),
  };
}

/**
 * Chạm trượt khỏi mọi phần tử: tìm phần tử nằm trên cùng có vùng chạm nới rộng chứa điểm chạm.
 * Phần tử có zIndex cao hơn được ưu tiên khi vùng chạm chồng nhau.
 */
export function pickByTouch(
  elements: readonly CanvasElement[],
  point: { x: number; y: number },
  scale: number,
  minPx: number = MIN_TOUCH_PX,
): string | null {
  const topFirst = [...elements].sort((a, b) => b.zIndex - a.zIndex);
  for (const element of topFirst) {
    const { width, height } = elementSize(element);
    const box = touchHitBox(width, height, scale, minPx);
    const local = toLocal(element, point);
    if (
      local.x >= box.x &&
      local.x <= box.x + box.width &&
      local.y >= box.y &&
      local.y <= box.y + box.height
    ) {
      return element.id;
    }
  }
  return null;
}
