"use client";

import { Eye } from "lucide-react";
import { useState } from "react";
import { LazyThumbnail } from "@/components/templates/LazyThumbnail";
import { OccasionFilter, type Occasion } from "@/components/templates/OccasionFilter";
import { useEditorStore } from "@/lib/editor/store";
import { createReadyLetterFromTemplate, filterTemplatesByTopic } from "@/lib/templates";
import { Section } from "./ui";

function PrintSize() {
  return (
    <Section title="Bộ in mini">
      <p className="text-sm text-muted-foreground">
        Cả bộ in trên 1 tờ A4 hai mặt: phong bì 11,4 x 8,1 cm và tấm thiệp phẳng 10,5 x 7,4 cm.
        Bạn thiết kế cả mặt trước và mặt sau (có mã QR) của thiệp.
      </p>
    </Section>
  );
}

/** Thư viện mẫu trong trình soạn (AC-21.4). Thư đã xuất bản thì không đổi mẫu. */
export function TemplatePanel() {
  const current = useEditorStore((s) => s.doc.template_type);
  const published = useEditorStore((s) => s.published);
  const [occasion, setOccasion] = useState<Occasion>(current);
  const list = filterTemplatesByTopic(occasion);

  if (published) {
    return (
      <div className="space-y-6">
        <PrintSize />
        <Section title="Mẫu thư">
          <p className="text-sm text-muted-foreground">
            Thư đã xuất bản nên không đổi mẫu được. Bạn vẫn sửa được mọi thứ trên thiệp.
          </p>
        </Section>
      </div>
    );
  }

  function apply(id: string) {
    // Còn bước hoàn tác nghĩa là người dùng đã sửa gì đó trên bản đang soạn.
    const edited = useEditorStore.getState().past.length > 0;
    if (edited && !window.confirm("Đổi mẫu sẽ bỏ những gì bạn vừa sửa. Tiếp tục?")) return;
    useEditorStore.getState().load(createReadyLetterFromTemplate(id));
  }

  return (
    <div className="space-y-6">
      <PrintSize />
      <Section title="Mẫu thư">
        <OccasionFilter value={occasion} onChange={setOccasion} />
        <p aria-live="polite" className="sr-only">
          Đang hiện {list.length} mẫu
        </p>
        {list.length === 0 && (
          <p className="text-sm text-muted-foreground">Chưa có mẫu cho dịp này.</p>
        )}
        <ul className="space-y-3">
          {list.map((template) => (
            <li key={template.id} className="rounded-lg border bg-card p-2">
              <button
                type="button"
                onClick={() => apply(template.id)}
                className="block w-full rounded-md text-left hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
              >
                <LazyThumbnail id={template.id} />
                <span className="mt-2 block text-sm font-medium">{template.name}</span>
                <span className="block text-xs text-muted-foreground">{template.description}</span>
              </button>
              {/* Mở tab mới để không mất thiệp đang soạn. */}
              <a
                href={`/xem-thu/${template.id}`}
                target="_blank"
                rel="noopener"
                className="mt-1 inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-primary underline-offset-4 hover:underline"
              >
                <Eye aria-hidden className="size-3.5" /> Xem thử trang web (tab mới)
              </a>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
