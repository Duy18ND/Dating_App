"use client";

import { Eye } from "lucide-react";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { LazyThumbnail } from "@/components/templates/LazyThumbnail";
import { OccasionFilter, type Occasion } from "@/components/templates/OccasionFilter";
import { filterTemplates } from "@/lib/templates";

/** Thư viện mẫu ở trang chủ: lọc theo dịp, dùng mẫu hoặc xem thử trang web (FR-21). */
export function TemplateGallery() {
  const [occasion, setOccasion] = useState<Occasion>("all");
  const list = filterTemplates(occasion);

  return (
    <>
      <OccasionFilter value={occasion} onChange={setOccasion} className="mt-4" />
      <p aria-live="polite" className="sr-only">
        Đang hiện {list.length} mẫu
      </p>
      {list.length === 0 && (
        <p className="mt-6 text-sm text-muted-foreground">Chưa có mẫu cho dịp này.</p>
      )}
      <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {list.map((template, index) => (
          <li key={template.id}>
            <div
              className="lift flex h-full flex-col rounded-2xl border bg-card p-3 hover:border-primary"
              // Nghiêng xen kẽ khi rê chuột, như thiệp đặt trên bàn.
              style={{ "--tilt": index % 2 === 0 ? "-1.2deg" : "1.2deg" } as CSSProperties}
            >
              <Link
                href={`/editor?template=${template.id}`}
                className="block rounded-lg focus-visible:ring-3 focus-visible:ring-ring"
              >
                <LazyThumbnail id={template.id} />
                <h3 className="mt-3 font-semibold">{template.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{template.description}</p>
              </Link>
              <Link
                href={`/xem-thu/${template.id}`}
                prefetch={false}
                aria-label={`Xem thử trang web của mẫu ${template.name}`}
                className="mt-auto inline-flex min-h-11 items-center gap-1.5 self-start pt-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                <Eye aria-hidden className="size-4" /> Xem thử trang web
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
