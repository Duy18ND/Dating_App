"use client";

import { Coffee, Download } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { CopyButton } from "./CopyButton";

const DONATE_QR_SRC = "/donate-qr-bank.webp";

// Thông tin tài khoản do chủ dự án điền trong biến môi trường (C-03). Thiếu thì ẩn phần chép STK.
const BANK = {
  bank: process.env.NEXT_PUBLIC_DONATE_BANK_NAME ?? "",
  number: process.env.NEXT_PUBLIC_DONATE_ACCOUNT_NUMBER ?? "",
  name: process.env.NEXT_PUBLIC_DONATE_ACCOUNT_NAME ?? "",
};

/** Khung QR ủng hộ: ảnh tĩnh, nút Lưu ảnh QR và Copy STK (quy tắc 3, không có API thanh toán). */
export function DonatePanel({ compact = false }: { compact?: boolean }) {
  return (
    <aside
      className={
        compact
          ? "space-y-2.5 rounded-xl border border-primary/20 bg-accent/40 p-3.5 text-center"
          : "space-y-3 rounded-2xl border bg-card p-5 text-center shadow-xs"
      }
    >
      <p className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-primary">
        <Coffee className="size-4" />
        {compact ? "Mời tụi mình 1 ly cà phê nhé ☕" : "Ủng hộ Thư Nhỏ ☕"}
      </p>
      <p className="mx-auto max-w-sm text-xs leading-relaxed text-muted-foreground">
        {compact
          ? "Web miễn phí 100%. Nếu tấm thiệp làm người ấy mỉm cười, gửi chút yêu thương nuôi server chạy mượt nhé — hoàn toàn tùy tâm ạ 💌"
          : "Thư Nhỏ hoàn toàn miễn phí. Nếu bạn thấy hữu ích, mời tụi mình 1 ly cà phê nuôi server chạy mượt nhé — hoàn toàn tùy tâm ạ 💌"}
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element -- giữ nguyên ảnh QR để quét chuẩn */}
      <img
        src={DONATE_QR_SRC}
        alt={BANK.name ? `Mã QR ủng hộ ${BANK.name}` : "Mã QR ủng hộ Thư Nhỏ"}
        className={
          compact
            ? "mx-auto w-44 rounded-xl border bg-white p-1 shadow-xs"
            : "mx-auto w-52 rounded-xl border bg-white p-1.5 shadow-xs"
        }
      />
      {BANK.number ? (
        <dl className="mx-auto max-w-xs space-y-0.5 text-xs">
          {BANK.bank && (
            <div>
              <dt className="sr-only">Ngân hàng</dt>
              <dd className="text-muted-foreground">{BANK.bank}</dd>
            </div>
          )}
          <div>
            <dt className="sr-only">Số tài khoản</dt>
            <dd className="font-semibold tracking-wide tabular-nums">{BANK.number}</dd>
          </div>
          {BANK.name && (
            <div>
              <dt className="sr-only">Chủ tài khoản</dt>
              <dd className="font-semibold tracking-wide">{BANK.name}</dd>
            </div>
          )}
        </dl>
      ) : (
        <p className="text-[11px] text-muted-foreground">
          Quét được từ mọi ứng dụng ngân hàng, ZaloPay & MoMo
        </p>
      )}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <a
          href={DONATE_QR_SRC}
          download="ung-ho-thu-nho-qr.webp"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <Download className="size-3.5" /> Lưu ảnh QR
        </a>
        {BANK.number && <CopyButton value={BANK.number} label="Copy STK" />}
      </div>
    </aside>
  );
}
