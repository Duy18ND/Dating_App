"use client";

import { Hand, MailOpen, Monitor, Smartphone } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { EffectDemo } from "@/lib/effect-demo";
import { useEditorStore } from "@/lib/editor/store";
import {
  isBridgeMessage,
  PREVIEW_PATH,
  selectedSectionId,
  type FromPreview,
  type ToPreview,
} from "@/lib/preview-bridge";
import { cn } from "@/lib/utils";

const DEVICES = {
  phone: { label: "Điện thoại", width: 390, height: 780, icon: Smartphone },
  pc: { label: "PC", width: 1366, height: 800, icon: Monitor },
} as const;
type Device = keyof typeof DEVICES;

/** Gom các lần gõ liên tiếp trước khi gửi sang iframe. */
const SEND_DELAY_MS = 200;
/** Mạng chậm vẫn kịp tải; quá mức này mới báo lỗi. */
const LOAD_TIMEOUT_MS = 15_000;

/** Xem trước trang web trong iframe đúng bề rộng thiết bị rồi thu nhỏ cho vừa khung (FR-16). */
export function WebPreview({
  focusId,
  focusSeq,
  demo,
  onSelectSection,
  compact = false,
}: {
  focusId: string | null;
  focusSeq: number;
  demo?: EffectDemo;
  onSelectSection: (id: string) => void;
  /** Điện thoại: ẩn bớt nút để dành chỗ cho trang. */
  compact?: boolean;
}) {
  const doc = useEditorStore((s) => s.doc);
  const [device, setDevice] = useState<Device>("phone");
  const [replay, setReplay] = useState(0);
  // Bấm "Về trang đã mở" thì bỏ lần xem thử đó, để khung không dựng lại ở trạng thái phong bì đóng.
  const [dismissed, setDismissed] = useState(0);
  const activeDemo = demo && demo.nonce !== dismissed ? demo : undefined;
  const [tryOut, setTryOut] = useState(false);
  const sectionIds = useRef<string[]>([]);
  useEffect(() => {
    sectionIds.current = doc.web_config.sections?.map((s) => s.id) ?? [];
  });
  const [ready, setReady] = useState(0);
  const [failed, setFailed] = useState(false);
  // Đổi key để tải lại iframe khi bấm "Thử lại".
  const [attempt, setAttempt] = useState(0);
  const [scale, setScale] = useState(0);
  const [boxHeight, setBoxHeight] = useState(0);
  const select = useRef(onSelectSection);
  useEffect(() => {
    select.current = onSelectSection;
  });
  const frame = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const size = DEVICES[device];

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const expected = {
        origin: window.location.origin,
        source: frame.current?.contentWindow,
        tag: "pls-preview" as const,
      };
      if (!isBridgeMessage(event, expected)) return;
      const data = event.data as FromPreview;
      if (data.type === "ready") {
        setReady((n) => n + 1);
        setFailed(false);
      }
      const id = selectedSectionId(data, sectionIds.current);
      if (id) select.current(id);
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);

  // iframe không báo sẵn sàng thì coi như lỗi, hiện nút Thử lại (AC-19.7).
  useEffect(() => {
    if (ready > 0) return;
    const timer = window.setTimeout(() => setFailed(true), LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [ready, attempt]);

  useEffect(() => {
    if (ready === 0) return;
    const timer = window.setTimeout(() => {
      const message: ToPreview = {
        source: "pls-editor",
        letter: { ...doc, slug: "xemthu", expires_at: "2099-12-31T00:00:00.000Z" },
        focusId,
        focusSeq,
        replay,
        interactive: tryOut,
        demo: activeDemo,
      };
      frame.current?.contentWindow?.postMessage(message, window.location.origin);
    }, SEND_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [doc, focusId, focusSeq, replay, ready, tryOut, activeDemo]);

  useEffect(() => {
    const element = box.current!;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      // Điện thoại: vừa bề ngang, cuộn bên trong khung. PC: thu cả màn hình cho vừa.
      const next =
        device === "phone"
          ? Math.min(1, width / size.width)
          : Math.min(1, width / size.width, height / size.height);
      setScale(Math.max(0, next));
      setBoxHeight(height);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [device, size.width, size.height]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-wrap items-center justify-center gap-2 border-b bg-card px-3 py-1.5">
        <p className="text-xs text-muted-foreground">
          {tryOut ? "Đang bấm thử như người nhận (không ghi phản hồi)" : "Bấm vào một phần trên trang để sửa"}
        </p>
        <Button
          type="button"
          variant={tryOut ? "default" : "outline"}
          size="sm"
          aria-pressed={tryOut}
          title="Bấm thử nút, thẻ cào, bình chọn như người nhận"
          onClick={() => setTryOut((value) => !value)}
        >
          <Hand /> Bấm thử
        </Button>
        <div
          role="group"
          aria-label="Cỡ màn hình xem trước"
          className={cn("flex rounded-lg border p-0.5", compact && "hidden")}
        >
          {(Object.keys(DEVICES) as Device[]).map((id) => {
            const Icon = DEVICES[id].icon;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={device === id}
                onClick={() => setDevice(id)}
                className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm aria-pressed:bg-primary aria-pressed:text-primary-foreground"
              >
                <Icon className="size-4" /> {DEVICES[id].label}
              </button>
            );
          })}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setReplay((n) => n + 1)}
        >
          <MailOpen /> Xem cách mở thư
        </Button>
        {(replay > 0 || activeDemo?.target === "open") && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setReplay(0);
              setDismissed(demo?.nonce ?? 0);
            }}
          >
            Về trang đã mở
          </Button>
        )}
      </div>
      <div
        ref={box}
        className="relative flex min-h-0 flex-1 items-start justify-center overflow-hidden bg-canvas"
      >
        {/* Khung ngoài giữ đúng kích thước sau khi thu nhỏ để canh giữa được. */}
        {ready === 0 && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-canvas p-6 text-center">
            {failed ? (
              <>
                <p role="alert" className="text-sm">
                  Chưa tải được bản xem trước. Hãy kiểm tra mạng rồi thử lại.
                </p>
                <Button
                  type="button"
                  className="h-11"
                  onClick={() => {
                    setFailed(false);
                    setAttempt((n) => n + 1);
                  }}
                >
                  Thử lại
                </Button>
              </>
            ) : (
              <div role="status" className="w-full max-w-xs space-y-3">
                <span className="sr-only">Đang tải bản xem trước</span>
                {["h-8 w-2/3", "h-40 w-full", "h-5 w-5/6", "h-5 w-1/2"].map((size) => (
                  <div
                    key={size}
                    aria-hidden
                    className={cn("animate-pulse rounded-lg bg-card motion-reduce:animate-none", size)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
        <div
          className={cn(
            "overflow-hidden bg-background",
            device === "phone" ? "border-x" : "my-auto rounded-lg border shadow-md",
          )}
          style={{
            width: size.width * scale,
            height: device === "phone" ? boxHeight : size.height * scale,
          }}
        >
          <iframe
            key={attempt}
            ref={frame}
            src={PREVIEW_PATH}
            title={`Xem trước trang web cỡ ${size.label}`}
            // Nhạc phát khi bấm mở phong bì trong khung xem trước.
            allow="autoplay"
            className="origin-top-left border-0"
            style={{
              width: size.width,
              height: device === "phone" && scale > 0 ? boxHeight / scale : size.height,
              transform: `scale(${scale})`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
