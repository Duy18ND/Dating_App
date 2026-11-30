"use client";

import { useEffect, useState } from "react";
import { isBridgeMessage, type FromPreview, type ToPreview } from "@/lib/preview-bridge";
import { LetterExperience } from "./LetterExperience";

/** Phía trong iframe: vẽ bản nháp bằng đúng thành phần của trang người nhận. */
export function DraftPreview() {
  const [message, setMessage] = useState<ToPreview>();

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
    // Bấm vào một phần thì báo trình soạn mở ô sửa. Không chặn sự kiện để nút trong phần vẫn chạy.
    const pick = (event: MouseEvent) => {
      const sectionId = (event.target as Element)
        .closest?.("[data-section-id]")
        ?.getAttribute("data-section-id");
      if (!sectionId) return;
      const select: FromPreview = { source: "pls-preview", type: "select", sectionId };
      parent?.postMessage(select, origin);
    };
    document.addEventListener("click", pick);
    return () => {
      window.removeEventListener("message", receive);
      document.removeEventListener("click", stayHere, true);
      document.removeEventListener("click", pick);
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
  const highlight = focusId
    ? `[data-section-id="${CSS.escape(focusId)}"] { outline: 2px solid #8E2424; outline-offset: 6px; }`
    : "";
  return (
    <>
      {/* Chỉ có trong khung xem trước của trình soạn: viền gợi ý phần bấm để sửa. */}
      <style>{`
        [data-section-id] { cursor: pointer; border-radius: 12px; }
        @media (hover: hover) {
          [data-section-id]:hover { outline: 2px dashed rgba(142, 36, 36, 0.35); outline-offset: 6px; }
        }
        ${highlight}
      `}</style>
      <LetterExperience
      key={message.replay}
      letter={message.letter}
      recipient=""
      preview
        initialStep={message.replay === 0 ? "open" : "sealed"}
      />
    </>
  );
}
