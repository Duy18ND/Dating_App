"use client";

import { Eye, PencilLine } from "lucide-react";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { LazyThumbnail } from "@/components/templates/LazyThumbnail";
import { OccasionFilter, type Occasion } from "@/components/templates/OccasionFilter";
import { buttonVariants } from "@/components/ui/button";
import { filterTemplatesByTopic, groupedTemplates, type Template } from "@/lib/templates";

function TemplateCard({ template, index }: { template: Template; index: number }) {
  return (
    <li>
      <div
        className="lift flex h-full flex-col rounded-2xl border bg-card p-3 transition-colors hover:border-primary"
        // Nghiêng nhẹ xen kẽ khi rê chuột, như thiệp đặt trên bàn.
        style={{ "--tilt": index % 2 === 0 ? "-1deg" : "1deg" } as CSSProperties}
      >
        <Link
          href={`/editor?template=${template.id}`}
          className="block rounded-lg focus-visible:ring-3 focus-visible:ring-ring"
        >
          <LazyThumbnail id={template.id} />
          <div className="mt-3 flex items-start justify-between gap-2">
            <h3 className="font-semibold text-foreground">{template.name}</h3>
          </div>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{template.description}</p>
        </Link>

        {template.tags.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1">
            {template.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-accent px-2 py-0.5 text-[11px] text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex items-center gap-2 pt-3">
          <Link
            href={`/editor?template=${template.id}`}
            className={buttonVariants({ size: "sm", className: "h-9 flex-1 gap-1.5 text-xs" })}
          >
            <PencilLine aria-hidden className="size-3.5" />
            Dùng mẫu
          </Link>
          <Link
            href={`/xem-thu/${template.id}`}
            prefetch={false}
            aria-label={`Xem thử trang web của mẫu ${template.name}`}
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "h-9 gap-1.5 px-2.5 text-xs",
            })}
          >
            <Eye aria-hidden className="size-3.5" />
            Xem thử
          </Link>
        </div>
      </div>
    </li>
  );
}

/** Thư viện mẫu ở trang chủ: sắp theo nhóm chủ đề gọn gàng, ưu tiên Noel & Tết (FR-21). */
export function TemplateGallery() {
  const [occasion, setOccasion] = useState<Occasion>("all");
  const list = filterTemplatesByTopic(occasion);
  const groups = groupedTemplates();

  return (
    <>
      <OccasionFilter value={occasion} onChange={setOccasion} className="mt-4" />
      <p aria-live="polite" className="sr-only">
        Đang hiện {list.length} mẫu
      </p>
      {list.length === 0 && (
        <p className="mt-6 text-sm text-muted-foreground">Chưa có mẫu cho dịp này.</p>
      )}

      {occasion === "all" ? (
        <div className="mt-8 space-y-10">
          {groups.map((group) => (
            <div key={group.id} className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-semibold text-foreground">{group.title}</h3>
                    {group.badge && (
                      <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                        {group.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">{group.subtitle}</p>
                </div>
                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                  {group.templates.length} mẫu
                </span>
              </div>
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {group.templates.map((template, index) => (
                  <TemplateCard key={template.id} template={template} index={index} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((template, index) => (
            <TemplateCard key={template.id} template={template} index={index} />
          ))}
        </ul>
      )}
    </>
  );
}
