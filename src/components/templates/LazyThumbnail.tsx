"use client";

import { useEffect, useRef, useState } from "react";
import { TemplatePreview } from "@/components/home/TemplatePreview";

/** Ảnh mẫu chỉ vẽ khi cuộn tới gần, để danh sách 12 mẫu vẫn mượt trên điện thoại (AC-21.3). */
export function LazyThumbnail({ id }: { id: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || visible) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setVisible(true);
      },
      { rootMargin: "200px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [visible]);

  return (
    // Giữ sẵn đúng tỷ lệ mặt thiệp để trang không nhảy khi ảnh hiện ra.
    <div ref={ref} aria-hidden className="aspect-[1760/1240] w-full">
      {visible ? (
        <TemplatePreview id={id} />
      ) : (
        <div className="h-full w-full rounded-md border bg-muted" />
      )}
    </div>
  );
}
