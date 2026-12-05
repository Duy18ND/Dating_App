"use client";

import { ChevronDown, ChevronUp, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "thunho:guide:dismissed:v1";

export function readGuideDismissed(): boolean {
  try {
    return typeof window !== "undefined" && window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function writeGuideDismissed(dismissed: boolean): void {
  try {
    if (typeof window === "undefined") return;
    if (dismissed) window.localStorage.setItem(STORAGE_KEY, "1");
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Bỏ qua khi trình duyệt chặn localStorage.
  }
}

export type GuideStep = "card" | "web" | "kit" | "publish";

interface EditorGuideProps {
  desktop: boolean;
  activeStep: GuideStep;
  published: boolean;
  onGoCard: () => void;
  onGoWeb: () => void;
  onGoKit: () => void;
  onDismiss: () => void;
}

const STEP_TIPS: Record<GuideStep, string> = {
  card: "Thiệp đã có sẵn bố cục hoàn chỉnh — chạm vào chữ để sửa, hoặc dùng thanh công cụ để đổi phông, nền giấy, sticker, mã QR.",
  web: "Trang web mở bằng mã QR đã điền sẵn lời nhắn, câu hỏi tương tác và nhạc nền — bấm vào từng phần để sửa hoặc thêm Photobooth, Thẻ cào.",
  kit: "Kiểm tra cả phong bì C7 và thiệp 2 mặt trên đúng 1 tờ A4, có thể tải PDF thử trước khi xuất bản.",
  publish:
    "Hoàn tất! Bấm Xuất bản ở góc trên phải để lấy link gửi người nhận, tải PDF in và xem câu trả lời của họ.",
};

/**
 * Thanh gợi ý 4 bước tương tác cho người mới mở trình thiết kế.
 * Bấm từng bước nhảy thẳng tới đúng màn; trên điện thoại thu gọn 1 dòng để không che canvas.
 */
export function EditorGuide({
  desktop,
  activeStep,
  published,
  onGoCard,
  onGoWeb,
  onGoKit,
  onDismiss,
}: EditorGuideProps) {
  const [expandedMobile, setExpandedMobile] = useState(false);
  const [focusedTip, setFocusedTip] = useState<GuideStep | null>(null);
  const currentTip = focusedTip ?? activeStep;

  const steps: { id: GuideStep; label: string; onClick: () => void }[] = [
    {
      id: "card",
      label: "1. Sửa thiệp giấy",
      onClick: () => {
        setFocusedTip("card");
        onGoCard();
      },
    },
    {
      id: "web",
      label: "2. Trang web & nhạc",
      onClick: () => {
        setFocusedTip("web");
        onGoWeb();
      },
    },
    {
      id: "kit",
      label: "3. Xem bản in A4",
      onClick: () => {
        setFocusedTip("kit");
        onGoKit();
      },
    },
    {
      id: "publish",
      label: published ? "4. Lưu & chia sẻ" : "4. Xuất bản lấy QR",
      onClick: () => setFocusedTip("publish"),
    },
  ];

  if (!desktop && !expandedMobile) {
    return (
      <div className="flex shrink-0 items-center justify-between gap-2 border-b bg-accent/70 px-3 py-1.5 text-xs">
        <button
          type="button"
          onClick={() => setExpandedMobile(true)}
          className="flex min-w-0 flex-1 items-center gap-1.5 text-left font-medium text-foreground"
        >
          <Sparkles aria-hidden className="size-3.5 shrink-0 text-primary" />
          <span className="truncate">Mẫu đã điền sẵn · Xem gợi ý 4 bước làm thiệp</span>
          <ChevronDown aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
        </button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Ẩn gợi ý"
          className="size-7 shrink-0"
          onClick={onDismiss}
        >
          <X className="size-3.5" />
        </Button>
      </div>
    );
  }

  return (
    <section
      aria-label="Gợi ý các bước tạo thiệp"
      className="shrink-0 border-b bg-accent/65 px-3 py-2 text-xs"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 pr-1 font-medium text-primary">
          <Sparkles aria-hidden className="size-3.5" />
          Gợi ý nhanh:
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {steps.map((step) => {
            const active = currentTip === step.id;
            return (
              <button
                key={step.id}
                type="button"
                aria-pressed={active}
                onClick={step.onClick}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-primary bg-card text-primary shadow-2xs"
                    : "border-border/80 bg-card/60 text-muted-foreground hover:bg-card hover:text-foreground",
                )}
              >
                {step.label}
              </button>
            );
          })}
        </div>
        <div className="ml-auto flex items-center gap-1">
          {!desktop && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => setExpandedMobile(false)}
            >
              <ChevronUp className="size-3.5" /> Thu gọn
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Ẩn gợi ý"
            title="Ẩn gợi ý (có thể mở lại bằng nút ? trên thanh tiêu đề)"
            className="size-7"
            onClick={onDismiss}
          >
            <X className="size-3.5" />
          </Button>
        </div>
      </div>
      <p className="mx-auto mt-1 max-w-6xl text-xs text-muted-foreground">{STEP_TIPS[currentTip]}</p>
    </section>
  );
}
