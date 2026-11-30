"use client";

import { Maximize, Minus, Plus } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { elementSize } from "@/lib/editor/hit-area";
import { currentElements, currentHeight, useEditorStore } from "@/lib/editor/store";
import { PRINT_CONFIG } from "@/lib/print-config";
import { LayersDialog } from "./LayersDialog";
import { TextEditOverlay } from "./TextEditOverlay";

// Konva cần window nên không render phía server.
const EditorStage = dynamic(() => import("./EditorStage"), { ssr: false });

const { width: W } = PRINT_CONFIG.CANVAS;
/** Mức phóng khung nhìn (AC-18.8). Chỉ là trạng thái xem: không lưu, không vào PDF. */
const ZOOMS = [1, 1.5, 2, 3, 4] as const;

function ZoomControls({ level, onChange }: { level: number; onChange: (level: number) => void }) {
  const zoom = ZOOMS[level];
  return (
    <div
      role="group"
      aria-label="Phóng to khung thiệp"
      className="absolute right-2 bottom-2 z-10 flex items-center gap-0.5 rounded-xl border bg-card/95 p-0.5 shadow-md"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-10"
        aria-label="Thu nhỏ"
        disabled={level === 0}
        onClick={() => onChange(level - 1)}
      >
        <Minus />
      </Button>
      <span aria-live="polite" className="w-11 text-center text-xs tabular-nums">
        {Math.round(zoom * 100)}%
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-10"
        aria-label="Phóng to"
        disabled={level === ZOOMS.length - 1}
        onClick={() => onChange(level + 1)}
      >
        <Plus />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-10"
        aria-label="Vừa màn hình"
        title="Vừa màn hình"
        disabled={level === 0}
        onClick={() => onChange(0)}
      >
        <Maximize />
      </Button>
    </div>
  );
}

/** Khung chứa canvas: tự tính scale để tờ thư vừa khung, nhân thêm mức phóng người dùng chọn. */
export function EditorCanvas({ hideControls = false }: { hideControls?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(0);
  const [level, setLevel] = useState(0);
  const tool = useEditorStore((s) => s.tool);
  const face = useEditorStore((s) => `${s.face}:${s.boardId ?? ""}`);
  const H = useEditorStore(currentHeight);
  const zoom = ZOOMS[level];
  const scale = fit * zoom;
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  // Đổi mặt thiệp thì về lại vừa màn hình.
  const [lastFace, setLastFace] = useState(face);
  if (face !== lastFace) {
    setLastFace(face);
    setLevel(0);
  }

  useEffect(() => {
    const element = ref.current!;
    setContainer(element);
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setFit(Math.max(0, Math.min(width / W, height / H)));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [H]);

  // Phóng quanh phần tử đang chọn, không có thì quanh tâm tấm thiệp. Không có hiệu ứng chạy.
  useLayoutEffect(() => {
    const box = ref.current;
    const page = sheet.current;
    if (!box || !page || fit === 0) return;
    const state = useEditorStore.getState();
    const selected = currentElements(state).find((el) => el.id === state.selectedId);
    const size = selected ? elementSize(selected) : null;
    const cx = selected && size ? selected.x + size.width / 2 : W / 2;
    const cy = selected && size ? selected.y + size.height / 2 : H / 2;
    box.scrollLeft = page.offsetLeft + cx * fit * ZOOMS[level] - box.clientWidth / 2;
    box.scrollTop = page.offsetTop + cy * fit * ZOOMS[level] - box.clientHeight / 2;
  }, [level, fit, H]);

  return (
    <div className="relative flex min-h-0 flex-1">
      <div
        ref={ref}
        // touch-action: none để kéo/vẽ trên điện thoại không làm cuộn trang; khi phóng to,
        // kéo vùng trống trên tấm thiệp để xem chỗ khác (EditorStage).
        className={`flex min-h-0 flex-1 touch-none bg-canvas p-3 select-none md:p-6 ${
          level > 0 ? "overflow-auto" : "overflow-hidden"
        }`}
        onPointerDown={(event) => {
          // Chạm vào vùng xám quanh tờ thư thì bỏ chọn.
          if (event.target === event.currentTarget) useEditorStore.getState().select(null);
        }}
      >
        {fit > 0 && (
          <div
            ref={sheet}
            className="relative m-auto shrink-0 shadow-md"
            style={{
              width: W * scale,
              height: H * scale,
              cursor: tool === "pen" ? "crosshair" : tool === "eraser" ? "cell" : undefined,
            }}
          >
            <EditorStage scale={scale} panContainer={level > 0 ? container : null} />
            <TextEditOverlay scale={scale} />
          </div>
        )}
      </div>
      {/* Bảng thuộc tính đang mở thì khung thiệp rất thấp: ẩn nút nổi để không che thiệp. */}
      {!hideControls && (
        <>
          <div className="absolute bottom-2 left-2 z-10">
            <LayersDialog />
          </div>
          <ZoomControls level={level} onChange={setLevel} />
        </>
      )}
    </div>
  );
}
