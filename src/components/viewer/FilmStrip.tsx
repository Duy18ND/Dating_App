import type { ReactNode } from "react";

/** Hàng lỗ răng cưa của cuộn phim, vẽ bằng CSS. */
const SPROCKETS = {
  backgroundImage: "repeating-linear-gradient(90deg, #F4EFE6 0 10px, transparent 10px 22px)",
};

/**
 * Ảnh kỷ niệm kiểu "Dải phim ngang" (FR-20). Người xem tự vuốt ngang, không có gì tự chạy.
 * Khi bật giảm chuyển động thì thành lưới ảnh tĩnh (AC-20.2), chỉ bằng CSS.
 */
export function FilmStrip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl bg-[#1E1B1A] py-2 motion-reduce:bg-transparent motion-reduce:py-0">
      <div aria-hidden className="mx-3 h-2 motion-reduce:hidden" style={SPROCKETS} />
      <ul
        // Vùng cuộn ngang phải focus được để dùng phím mũi tên.
        tabIndex={0}
        aria-label={`${label} (vuốt ngang hoặc dùng phím mũi tên)`}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto overflow-y-hidden overscroll-x-contain px-3 py-3 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:grid motion-reduce:snap-none motion-reduce:gap-5 motion-reduce:overflow-visible motion-reduce:p-0 sm:motion-reduce:grid-cols-2"
      >
        {children}
      </ul>
      <div aria-hidden className="mx-3 h-2 motion-reduce:hidden" style={SPROCKETS} />
    </div>
  );
}

export function FilmFrame({ children }: { children: ReactNode }) {
  return (
    <li className="w-[78%] shrink-0 snap-center motion-reduce:w-auto sm:w-[46%]">{children}</li>
  );
}
