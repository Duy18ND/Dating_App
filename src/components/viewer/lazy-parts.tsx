"use client";

import dynamic from "next/dynamic";

// Trang người nhận chỉ tải mã của hiệu ứng và phần mà lá thư dùng (T-67, AC-20.7).
// Phần trang trí không cần khung chờ; phần có nội dung giữ chỗ để trang không nhảy.
const holder = (minHeight: number) =>
  function Holder() {
    return <div aria-hidden style={{ minHeight }} />;
  };

export const ParticleLayer = dynamic(() => import("./ParticleLayer").then((m) => m.ParticleLayer));
export const HeaderGarland = dynamic(() => import("./StoryExtras").then((m) => m.HeaderGarland));
export const PhotoboothStrip = dynamic(
  () => import("./StoryExtras").then((m) => m.PhotoboothStrip),
  { loading: holder(320) },
);
export const ScratchCard = dynamic(() => import("./StoryExtras").then((m) => m.ScratchCard), {
  loading: holder(220),
});
export const FilmStrip = dynamic(() => import("./FilmStrip").then((m) => m.FilmStrip), {
  loading: holder(260),
});
export const FilmFrame = dynamic(() => import("./FilmStrip").then((m) => m.FilmFrame));
export const RingCounter = dynamic(() => import("./RingCounter").then((m) => m.RingCounter), {
  loading: holder(192),
});
export const StoryBoard = dynamic(() => import("./StoryBoard").then((m) => m.StoryBoard), {
  loading: holder(240),
});
export const CardZoomModal = dynamic(() => import("./CardZoomModal").then((m) => m.CardZoomModal));
