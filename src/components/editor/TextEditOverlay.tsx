"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { fontFamilyOf } from "@/components/letter/hooks";
import { Button } from "@/components/ui/button";
import { currentElements, useEditorStore } from "@/lib/editor/store";
import { TEXT_DEFAULTS } from "@/lib/render/text";
import { LIMITS } from "@/lib/validation";

/** Mép trên của vùng còn nhìn thấy khi bàn phím mở (iOS đẩy cả trang lên). */
function useViewportTop() {
  const [top, setTop] = useState(0);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const update = () => setTop(viewport.offsetTop);
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
    };
  }, []);
  return top;
}

/** Bỏ qua một lần popstate do chính hộp sửa gọi history.back() khi đóng. */
let ignoreNextPop = false;

/**
 * Điện thoại: chữ trên canvas quá nhỏ để gõ trực tiếp. Hộp nhập riêng nằm ở mép trên vùng nhìn
 * thấy (bàn phím không che), ngoài vùng select-none/touch-none của canvas (AC-18.1 → 18.4).
 */
function MobileTextDialog({
  text,
  onChange,
  onClose,
}: {
  text: string;
  onChange: (text: string) => void;
  onClose: () => void;
}) {
  const top = useViewportTop();
  // Đọc trước khi autoFocus chuyển focus vào ô nhập, để trả focus khi đóng.
  const [opener] = useState(() => document.activeElement);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  // Nút quay lại của Android (và cử chỉ vuốt lùi) đóng hộp thay vì rời trình soạn.
  // Next.js nhận pushState gốc vào router nên không tải lại trang.
  useEffect(() => {
    let poppedByUser = false;
    window.history.pushState(null, "");
    const onPop = () => {
      if (ignoreNextPop) {
        ignoreNextPop = false;
        return;
      }
      poppedByUser = true;
      close.current();
    };
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      if (!poppedByUser) {
        ignoreNextPop = true;
        window.history.back();
      }
      if (opener instanceof HTMLElement && opener !== document.body && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [opener]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sửa chữ"
      className="fixed inset-x-0 z-50 space-y-2 border-b bg-card p-3 pt-[max(0.75rem,env(safe-area-inset-top))] shadow-lg"
      style={{ top }}
    >
      <textarea
        // autoFocus chạy ngay trong thao tác chạm (nơi gọi dùng flushSync) nên iOS mới mở bàn phím.
        autoFocus
        aria-label="Nội dung chữ"
        rows={3}
        value={text}
        maxLength={LIMITS.maxTextLength}
        spellCheck={false}
        onFocus={(event) => {
          const { length } = event.target.value;
          event.target.setSelectionRange(length, length);
        }}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose();
        }}
        className="w-full resize-none rounded-md border bg-card px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <Button type="button" className="h-11 w-full" onClick={onClose}>
        Xong
      </Button>
    </div>,
    document.body,
  );
}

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
  // setEditingText cũng kết thúc bước Undo đang gộp: cả phiên gõ là một bước.
  const close = () => setEditingText(null);
  const change = (text: string) => updateElement(element.id, { text }, `text:${element.id}`);

  if (coarse) {
    return (
      <MobileTextDialog key={element.id} text={element.text ?? ""} onChange={change} onClose={close} />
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
