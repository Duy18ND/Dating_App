"use client";

import { useMemo } from "react";
import { LetterView } from "@/components/letter/LetterView";
import { previewQrUrl } from "@/lib/render/qr";
import { createReadyLetterFromTemplate } from "@/lib/templates";
import type { FaceId } from "@/types/letter";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** Ảnh xem trước vẽ trực tiếp từ JSON của mẫu nên luôn khớp với nội dung thật. */
export function TemplatePreview({ id, face = "front" }: { id: string; face?: FaceId }) {
  const card = useMemo(() => createReadyLetterFromTemplate(id).canvas_data.faces[face], [id, face]);
  return (
    <div className="pointer-events-none overflow-hidden rounded-md border" aria-hidden>
      <LetterView face={card} qrUrl={previewQrUrl(SITE_URL)} />
    </div>
  );
}
