"use client";

import { findTemplate } from "@/lib/templates";
import { cn } from "@/lib/utils";
import { TEMPLATE_TYPES, type TemplateType } from "@/types/letter";

export type Occasion = TemplateType | "all";

const OPTIONS: { value: Occasion; label: string }[] = [
  { value: "all", label: "Tất cả" },
  // Tên dịp lấy theo mẫu mặc định của dịp đó.
  ...TEMPLATE_TYPES.map((type) => ({ value: type, label: findTemplate(type)!.name })),
];

/** Lọc thư viện mẫu theo dịp (AC-21.3). */
export function OccasionFilter({
  value,
  onChange,
  className,
}: {
  value: Occasion;
  onChange: (value: Occasion) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label="Lọc mẫu theo dịp" className={cn("flex flex-wrap gap-2", className)}>
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className="min-h-10 rounded-full border bg-card px-3.5 text-sm hover:bg-accent aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
