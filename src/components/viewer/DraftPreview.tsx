"use client";

import { useEffect, useRef, useState } from "react";
import { isBridgeMessage, type FromPreview, type ToPreview } from "@/lib/preview-bridge";
import { LetterExperience } from "./LetterExperience";

/** Phía trong iframe: vẽ bản nháp bằng đúng thành phần của trang người nhận. */
export function DraftPreview() {
  const [message, setMessage] = useState<ToPreview>();
  const interactive = useRef(false);
  useEffect(() => {
    interactive.current = Boolean(message?.interactive);
  });

  useEffect(() => {
    const parent = window.parent === window ? null : window.parent;
    const origin = window.location.origin;
    const receive = (event: MessageEvent) => {
      if (event.origin !== origin) return;
      if (isBridgeMessage(event, { origin, source: parent, tag: "pls-editor" })) {
        setMessage(event.data as ToPreview);
      }
    };
    window.addEventListener("message", receive);
    const ready: FromPreview = { source: "pls-preview", type: "ready" };
    parent?.postMessage(ready, origin);
    // Link trong bản xem trước (VD "Làm một lá thư miễn phí") không được rời trang nháp.
    const stayHere = (event: MouseEvent) => {
      if ((event.target as Element).closest?.("a")) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    document.addEventListener("click", stayHere, true);
    // Chế độ Sửa (AC-19.2): bấm vào một phần chỉ chọn phần đó. Chặn sự kiện ở pha capture của
    // document, trước khi React nhận, để nút Đồng ý, thẻ cào, ô nhập trong phần không chạy.
    // Chế độ Bấm thử: để nguyên, tương tác như người nhận.
    const sectionOf = (event: Event) =>
      (event.target as Element | null)?.closest?.("[data-section-id]") ?? null;
    const pick = (event: MouseEvent) => {
      if (interactive.current) return;
      const section = sectionOf(event);
      if (!section) return;
      event.preventDefault();
      event.stopPropagation();
      const sectionId = section.getAttribute("data-section-id");
      if (!sectionId) return;
      const select: FromPreview = { source: "pls-preview", type: "select", sectionId };
      parent?.postMessage(select, origin);
    };
    const hold = (event: Event) => {
      if (interactive.current || !sectionOf(event)) return;
      event.stopPropagation();
      // Không cho focus vào ô nhập của người nhận. Không chặn touchstart để vẫn cuộn được.
      if (event.type === "mousedown") event.preventDefault();
    };
    const holdTypes = ["pointerdown", "mousedown", "touchstart"] as const;
    document.addEventListener("click", pick, true);
    for (const type of holdTypes) document.addEventListener(type, hold, { capture: true, passive: false });
    return () => {
      window.removeEventListener("message", receive);
      document.removeEventListener("click", stayHere, true);
      document.removeEventListener("click", pick, true);
      for (const type of holdTypes) document.removeEventListener(type, hold, true);
    };
  }, []);

  const focusId = message?.focusId;
  const focusSeq = message?.focusSeq;
  useEffect(() => {
    if (!focusId) return;
    // Chờ một nhịp để phần vừa bật hoặc vừa thêm đã được dựng.
    const timer = window.setTimeout(() => {
      document
        .querySelector(`[data-section-id="${CSS.escape(focusId)}"]`)
        ?.scrollIntoView({ block: "start", behavior: "smooth" });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [focusId, focusSeq]);

  if (!message) {
    return <p className="p-8 text-center text-sm text-muted-foreground">Đang chờ trình thiết kế...</p>;
  }
  const editing = !message.interactive;
  const highlight =
    editing && focusId
      ? `[data-section-id="${CSS.escape(focusId)}"] { outline: 2px solid #8E2424; outline-offset: 6px; }`
      : "";
  return (
    <>
      {/* Chỉ có trong khung xem trước của trình soạn: viền gợi ý phần bấm để sửa. */}
      <style>{`
        ${
          editing
            ? `[data-section-id] { cursor: pointer; border-radius: 12px; }
        [data-section-id] * { cursor: pointer !important; }
        @media (hover: hover) {
          [data-section-id]:hover { outline: 2px dashed rgba(142, 36, 36, 0.35); outline-offset: 6px; }
        }`
            : ""
        }
        ${highlight}
      `}</style>
      <LetterExperience
      key={message.replay}
      letter={message.letter}
      recipient=""
        editing={editing}
      preview
        initialStep={message.replay === 0 ? "open" : "sealed"}
      />
    </>
  );
}
