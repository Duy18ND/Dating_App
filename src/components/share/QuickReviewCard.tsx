"use client";

import { Check, LoaderCircle, Star } from "lucide-react";
import { useState, type FormEvent } from "react";
import { inputClass } from "@/components/editor/ui";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Thẻ đánh giá nhanh hiện ngay sau khi người dùng xuất bản xong thiệp.
 * Gửi về cùng endpoint /api/community/reviews (mặc định chờ duyệt trước khi hiện trang chủ).
 */
export function QuickReviewCard({ defaultName = "" }: { defaultName?: string }) {
  const [rating, setRating] = useState(0);
  const [hoverStar, setHoverStar] = useState(0);
  const [name, setName] = useState(() => defaultName.trim().slice(0, 60));
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string>();

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || rating < 1) return;
    setBusy(true);
    setError(undefined);
    try {
      const res = await fetch("/api/community/reviews", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author_name: name.trim(),
          rating,
          comment: comment.trim(),
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(body.error ?? "Chưa gửi được đánh giá, hãy thử lại.");
      setSent(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Chưa gửi được đánh giá.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div
        role="status"
        className="flex items-start gap-2 rounded-lg border border-primary/25 bg-card p-3 text-sm"
      >
        <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
        <p className="text-muted-foreground">
          Cảm ơn bạn đã góp ý! Đánh giá đã được ghi nhận và sẽ hiện trên trang chủ sau khi duyệt.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-lg border bg-card p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium">Thiệp vừa tạo ổn chứ? Chấm giúp Thư Nhỏ nhé</p>
        <div className="flex items-center gap-0.5" role="radiogroup" aria-label="Chấm sao Thư Nhỏ">
          {[1, 2, 3, 4, 5].map((star) => {
            const active = (hoverStar || rating) >= star;
            return (
              <button
                key={star}
                type="button"
                role="radio"
                aria-checked={rating === star}
                aria-label={`${star} sao`}
                onMouseEnter={() => setHoverStar(star)}
                onMouseLeave={() => setHoverStar(0)}
                onClick={() => setRating(star)}
                className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Star
                  className={cn(
                    "size-5 transition-colors",
                    active ? "fill-amber-400 text-amber-500" : "text-muted-foreground/40",
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>

      {rating > 0 && (
        <form onSubmit={submit} className="space-y-2.5 border-t pt-3">
          <input
            type="text"
            required
            maxLength={60}
            aria-label="Tên hoặc biệt danh"
            placeholder="Tên hoặc biệt danh của bạn"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={inputClass}
          />
          <textarea
            required
            minLength={3}
            maxLength={400}
            rows={2}
            aria-label="Nhận xét về Thư Nhỏ"
            placeholder="Viết 1 câu nhận xét hoặc góp ý để mình cải thiện Thư Nhỏ..."
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            className={cn(inputClass, "resize-none")}
          />
          {error && (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          )}
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={busy}>
              {busy && <LoaderCircle aria-hidden className="size-3.5 animate-spin motion-reduce:animate-none" />}
              Gửi đánh giá
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
