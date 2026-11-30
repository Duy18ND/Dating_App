"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { fontFamilyOf } from "@/components/letter/hooks";
import { Button } from "@/components/ui/button";
import { currentElements, useEditorStore } from "@/lib/editor/store";
import { TEXT_DEFAULTS } from "@/lib/render/text";
import { LIMITS } from "@/lib/validation";

/**
 * Ô nhập chữ HTML đặt khớp tọa độ lên canvas khi nhấp đúp vào chữ.
 * Dùng textarea thật để bộ gõ tiếng Việt (Telex/VNI) hoạt động đúng.
 * Gắn qua prop `overlay` của LetterView, và truyền editingTextId vào `hiddenElementId`.
 */
export function TextEditOverlay({ scale }: { scale: number }) {
  const element = useEditorStore((s) =>
    currentElements(s).find((el) => el.id === s.editingTextId && el.type === "text"),
  );
  const updateElement = useEditorStore((s) => s.updateElement);
  const setEditingText = useEditorStore((s) => s.setEditingText);
  const ref = useRef<HTMLTextAreaElement>(null);
  const id = element?.id;
  const coarse = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

  useEffect(() => {
    const area = ref.current;
    if (coarse || !id || !area) return;
    area.focus();
    area.setSelectionRange(area.value.length, area.value.length);
  }, [id, coarse]);

  // Chiều cao ô nhập bám theo nội dung.
  useLayoutEffect(() => {
    const area = ref.current;
    if (coarse || !area) return;
    area.style.height = "0";
    area.style.height = `${area.scrollHeight}px`;
  });

  if (!element) return null;
  // setEditingText cũng kết thúc bước Undo đang gộp.
  const close = () => setEditingText(null);

  const change = (text: string) => updateElement(element.id, { text }, `text:${element.id}`);

  // Điện thoại: chữ trên canvas quá nhỏ để gõ trực tiếp. Dùng ô nhập riêng ở đầu màn hình
  // (bàn phím không che), nằm ngoài vùng select-none/touch-none của canvas.
  if (coarse) {
    return createPortal(
      <div
        role="dialog"
        aria-label="Sửa chữ"
        className="fixed inset-x-0 top-0 z-50 space-y-2 border-b bg-card p-3 pt-[max(0.75rem,env(safe-area-inset-top))] shadow-lg"
      >
        <textarea
          // autoFocus chạy ngay trong thao tác chạm (nơi gọi dùng flushSync) nên iOS mới mở bàn phím.
          autoFocus
          aria-label="Nội dung chữ"
          rows={3}
          value={element.text ?? ""}
          maxLength={LIMITS.maxTextLength}
          spellCheck={false}
          onFocus={(event) => {
            const { length } = event.target.value;
            event.target.setSelectionRange(length, length);
          }}
          onChange={(event) => change(event.target.value)}
          className="w-full resize-none rounded-md border bg-card px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <Button type="button" className="h-11 w-full" onClick={close}>
          Xong
        </Button>
      </div>,
      document.body,
    );
  }

  return (
    <textarea
      ref={ref}
      aria-label="Nội dung chữ"
      value={element.text ?? ""}
      maxLength={LIMITS.maxTextLength}
      spellCheck={false}
      onChange={(event) => change(event.target.value)}
      onBlur={close}
      onKeyDown={(event) => {
        if (event.key === "Escape") close();
      }}
      className="absolute m-0 resize-none overflow-hidden border-0 bg-transparent p-0 outline-2 outline-primary outline-dashed"
      style={{
        left: element.x * scale,
        top: element.y * scale,
        width: (element.width ?? TEXT_DEFAULTS.width) * scale,
        fontFamily: fontFamilyOf(element.fontFamily),
        fontSize: (element.fontSize ?? TEXT_DEFAULTS.fontSize) * scale,
        lineHeight: TEXT_DEFAULTS.lineHeight,
        color: element.fill ?? TEXT_DEFAULTS.fill,
        textAlign: element.align ?? "left",
        transform: `rotate(${element.rotation}deg)`,
        transformOrigin: "0 0",
      }}
    />
  );
}
