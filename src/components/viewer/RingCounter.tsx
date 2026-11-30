import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Thời gian chạy nửa vòng. */
const HALF_MS = 600;

/**
 * Nửa vòng nằm trong một khung cắt nửa phải hoặc nửa trái. Vòng chạy bằng cách xoay nửa cung
 * từ vùng bị che vào vùng nhìn thấy, nên chỉ dùng transform (AC-20.5).
 */
function Half({ side, color, run }: { side: "right" | "left"; color: string; run: boolean }) {
  const right = side === "right";
  return (
    <span
      aria-hidden
      className={cn("absolute inset-y-0 w-1/2 overflow-hidden", right ? "right-0" : "left-0")}
    >
      <span
        className={cn("absolute inset-y-0 w-[200%] overflow-visible", right ? "right-0" : "left-0")}
      >
        <span
          className="absolute inset-0 transition-transform ease-linear motion-reduce:transition-none"
          style={{
            transform: `rotate(${run ? 0 : -180}deg)`,
            transitionDuration: `${HALF_MS}ms`,
            transitionDelay: right ? "0ms" : `${HALF_MS}ms`,
          }}
        >
          <span
            className={cn("absolute inset-y-0 w-1/2 overflow-hidden", right ? "right-0" : "left-0")}
          >
            <span
              className={cn(
                "absolute inset-y-0 w-[200%] rounded-full border-[6px]",
                right ? "right-0" : "left-0",
              )}
              style={{ borderColor: color }}
            />
          </span>
        </span>
      </span>
    </span>
  );
}

/** Con số kiểu "Vòng tròn chạy" (FR-20). Giảm chuyển động: vòng đầy sẵn, số cuối hiện ngay. */
export function RingCounter({
  run,
  accent,
  track,
  children,
}: {
  /** Đã cuộn tới: bắt đầu chạy vòng. */
  run: boolean;
  accent: string;
  track: string;
  children: ReactNode;
}) {
  return (
    <div className="relative flex size-40 items-center justify-center sm:size-48">
      <span
        aria-hidden
        className="absolute inset-0 rounded-full border-[6px]"
        style={{ borderColor: track }}
      />
      <Half side="right" color={accent} run={run} />
      <Half side="left" color={accent} run={run} />
      <div className="relative flex flex-col items-center">{children}</div>
    </div>
  );
}
