"use client";

import { Sparkles } from "lucide-react";
import { filterTemplatesByTopic, findTemplate, type TemplateTopic } from "@/lib/templates";
import { cn } from "@/lib/utils";
import { TEMPLATE_TYPES } from "@/types/letter";

export type Occasion = TemplateTopic;

const OPTIONS: { value: Occasion; label: string; highlight?: boolean }[] = [
  { value: "all", label: "Tất cả" },
  { value: "seasonal", label: "Noel & Tết", highlight: true },
  ...TEMPLATE_TYPES.map((type) => ({
    value: type,
    label: type === "holiday" ? "Sinh nhật / Lễ hội" : findTemplate(type)!.name,
  })),
];

/** Lọc thư viện mẫu theo chủ đề / dịp (AC-21.3). */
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
      {OPTIONS.map((option) => {
        const count = filterTemplatesByTopic(option.value).length;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex min-h-10 items-center gap-1.5 rounded-full border bg-card px-3.5 text-sm transition-colors hover:bg-accent aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground",
              option.highlight && "border-primary/40 font-medium text-primary",
            )}
          >
            {option.highlight && <Sparkles aria-hidden className="size-3.5" />}
            <span>{option.label}</span>
            <span className="text-xs opacity-70 tabular-nums">({count})</span>
          </button>
        );
      })}
    </div>
  );
}
