import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { ImageFrame } from "@/types/letter";

const CLIP_PATHS: Partial<Record<ImageFrame, string>> = {
  heart:
    "path('M 0.5 0.96 C 0.05 0.68 -0.02 0.28 0.22 0.1 C 0.36 0 0.47 0.12 0.5 0.3 C 0.53 0.12 0.64 0 0.78 0.1 C 1.02 0.28 0.95 0.68 0.5 0.96 Z')",
  star: "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)",
  arch: "inset(0 round 50% 50% 0 0)",
};

/** Khung cắt ảnh CSS cho ảnh trên trang web (tròn, trái tim, vòm, sao, polaroid, băng dính, dải phim). */
export function WebPhotoFrame({
  frame,
  children,
  className,
}: {
  frame?: ImageFrame;
  children: ReactNode;
  className?: string;
}) {
  if (!frame || frame === "none") return <>{children}</>;

  if (frame === "polaroid") {
    return (
      <div className={cn("rounded-sm bg-white p-2 pb-8 shadow-md", className)}>
        <div className="overflow-hidden">{children}</div>
      </div>
    );
  }
  if (frame === "tape") {
    return (
      <div className={cn("relative bg-white p-2 shadow-sm", className)}>
        <span
          aria-hidden
          className="pointer-events-none absolute -top-2 left-3 z-10 h-4 w-12 -rotate-12 bg-[#E8CEAA]/85"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -top-2 right-3 z-10 h-4 w-12 rotate-12 bg-[#E8CEAA]/85"
        />
        <div className="overflow-hidden rounded-xs">{children}</div>
      </div>
    );
  }
  if (frame === "film") {
    return (
      <div className={cn("relative rounded-md bg-[#1E1B1A] px-4 py-2.5 shadow-md", className)}>
        <div className="overflow-hidden rounded-xs">{children}</div>
      </div>
    );
  }
  if (frame === "circle") {
    return (
      <div className={cn("mx-auto aspect-square overflow-hidden rounded-full", className)}>
        {children}
      </div>
    );
  }
  if (frame === "heart") {
    return (
      <div
        className={cn("mx-auto aspect-square overflow-hidden", className)}
        style={{
          clipPath:
            "polygon(50% 94%, 15% 65%, 3% 43%, 4% 25%, 14% 11%, 28% 6%, 42% 12%, 50% 23%, 58% 12%, 72% 6%, 86% 11%, 96% 25%, 97% 43%, 85% 65%)",
        }}
      >
        {children}
      </div>
    );
  }
  if (frame === "star" || frame === "arch") {
    return (
      <div
        className={cn("mx-auto aspect-square overflow-hidden", className)}
        style={{ clipPath: CLIP_PATHS[frame] }}
      >
        {children}
      </div>
    );
  }
  return <div className={cn("overflow-hidden rounded-2xl", className)}>{children}</div>;
}
