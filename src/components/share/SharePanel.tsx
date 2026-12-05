"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { inputClass, Toggle } from "@/components/editor/ui";
import { Button } from "@/components/ui/button";
import { createQrBlob, letterUrl, quietZone } from "@/lib/render/qr";
import type { CanvasData } from "@/types/letter";
import { CopyButton } from "./CopyButton";
import { PrintDialog } from "./PrintDialog";
import { PrintGuide } from "./PrintGuide";

const QR_PNG_PX = 1024;
const QR_PREVIEW_PX = 480;

/** Màu và icon của mã QR đang đặt trên mặt sau thiệp. */
function qrDesign(canvas: CanvasData) {
  const element = canvas.faces.inside.elements.find((el) => el.type === "qr_code");
  return { color: element?.fill ?? "#2B2623", iconId: element?.iconId };
}

const letterQrBlob = (url: string, size: number, design: ReturnType<typeof qrDesign>) =>
  createQrBlob({ url, size, ...design, margin: quietZone(size) });

async function downloadQr(url: string, slug: string, canvas: CanvasData) {
  const blob = await letterQrBlob(url, QR_PNG_PX, qrDesign(canvas));
  const objectUrl = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement("a"), {
    href: objectUrl,
    download: `qr-${slug}.png`,
  });
  link.click();
  // Đợi trình duyệt bắt đầu tải rồi mới thu hồi.
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

/** Ảnh mã QR đúng như sẽ tải về, để quét thử ngay trên màn hình (H6). */
function QrPreview({ url, canvas }: { url: string; canvas: CanvasData }) {
  const { color, iconId } = qrDesign(canvas);
  const key = `${url}|${color}|${iconId ?? ""}`;
  const [result, setResult] = useState<{ key: string; src?: string }>();
  const current = result?.key === key ? result : undefined;

  useEffect(() => {
    let active = true;
    let objectUrl: string | undefined;
    letterQrBlob(url, QR_PREVIEW_PX, { color, iconId }).then(
      (blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setResult({ key, src: objectUrl });
      },
      () => active && setResult({ key }),
    );
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [key, url, color, iconId]);

  return (
    <figure className="flex flex-col items-center gap-1.5">
      <div className="flex size-44 items-center justify-center rounded-lg border bg-white p-1">
        {current?.src ? (
          // eslint-disable-next-line @next/next/no-img-element -- ảnh blob tạo tại trình duyệt
          <img src={current.src} alt="Mã QR mở lá thư" className="size-full" />
        ) : (
          <span role="status" className="px-3 text-center text-xs text-neutral-600">
            {current ? "Không hiện được mã QR, hãy thử nút tải bên dưới." : "Đang tạo mã QR..."}
          </span>
        )}
      </div>
      <figcaption className="text-xs text-muted-foreground">Quét thử bằng camera điện thoại</figcaption>
    </figure>
  );
}

export function LinkRow({ label, url }: { label: string; url: string }) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="flex items-center gap-2">
        <input
          className={inputClass}
          aria-label={label}
          readOnly
          value={url}
          onFocus={(event) => event.target.select()}
        />
        <CopyButton value={url} />
      </div>
    </div>
  );
}

/** Link bí mật duy nhất, QR tải PNG và nút xuất PDF. Dùng ở modal xuất bản và trang quản lý. */
export function SharePanel({
  slug,
  canvas,
  envelopeColor,
  recipientName,
  defaultHideBackground = false,
}: {
  slug: string;
  canvas: CanvasData;
  envelopeColor: string;
  recipientName: string;
  defaultHideBackground?: boolean;
}) {
  const [error, setError] = useState<string>();
  const [hideBackground, setHideBackground] = useState(defaultHideBackground);
  // Thành phần này chỉ dựng sau thao tác trên trình duyệt nên luôn có window.
  const url = letterUrl(window.location.origin, slug);

  return (
    <div className="space-y-4">
      <LinkRow label="Link lá thư" url={url} />

      <QrPreview url={url} canvas={canvas} />

      <Button
        type="button"
        variant="outline"
        onClick={() => {
          setError(undefined);
          downloadQr(url, slug, canvas).catch(() => setError("Không tạo được mã QR, hãy thử lại."));
        }}
      >
        <Download /> Tải mã QR (PNG)
      </Button>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="space-y-2">
        <PrintDialog
          label="Tải PDF bộ in"
          fileName={`bo-thiep-${slug}.pdf`}
          input={{
            canvas,
            qrUrl: url,
            envelopeColor,
            recipientName,
            background: !hideBackground,
          }}
        />
        <Toggle
          label="Ẩn nền phong bì và thiệp khi in (giấy Kraft hoặc giấy màu)"
          checked={hideBackground}
          onChange={setHideBackground}
        />
        <PrintGuide />
      </div>
    </div>
  );
}
