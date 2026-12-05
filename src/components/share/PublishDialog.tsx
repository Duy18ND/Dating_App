"use client";

import { Dialog } from "@base-ui/react/dialog";
import { LoaderCircle, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { runCelebration } from "@/lib/celebrate";
import { AuthRequiredError, createLetter, updateLetter } from "@/lib/client/api";
import {
  editorReturnPath,
  saveLocalDraft,
  type DraftScope,
} from "@/lib/editor/local-draft";
import { allowLeave, keepLeaveWarning } from "@/lib/editor/leave-guard";
import { useEditorStore } from "@/lib/editor/store";
import { isInAppBrowser } from "@/lib/in-app-browser";
import { findPlaceholders, type PlaceholderHit } from "@/lib/placeholders";
import { loginPath } from "@/lib/safe-redirect";
import { authBrowser, callbackUrl } from "@/lib/supabase/browser";
import { letterPayloadSchema } from "@/lib/validation";
import { QuickReviewCard } from "./QuickReviewCard";
import { SharePanel } from "./SharePanel";

const noSubscribe = () => () => {};

function useInAppBrowser() {
  return useSyncExternalStore(
    noSubscribe,
    () => isInAppBrowser(navigator.userAgent),
    () => false,
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-4 shrink-0">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3a7.17 7.17 0 0 1-10.67-3.77H1.39v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.39 14.33a7.2 7.2 0 0 1 0-4.66V6.58H1.39a12 12 0 0 0 0 10.84l4-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.39 6.58l4 3.09A7.16 7.16 0 0 1 12 4.75Z"
      />
    </svg>
  );
}

/** Nút Xuất bản kèm modal kết quả. Lần xuất bản sau cập nhật đúng thư cũ, giữ nguyên mã QR. */
export function PublishDialog({ draftScope }: { draftScope?: DraftScope }) {
  const doc = useEditorStore((s) => s.doc);
  const published = useEditorStore((s) => s.published);
  const hideBackground = useEditorStore((s) => s.printHideBackground);
  const setPublished = useEditorStore((s) => s.setPublished);
  const markSaved = useEditorStore((s) => s.markSaved);
  const inApp = useInAppBrowser();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [needsLogin, setNeedsLogin] = useState(false);
  const [placeholders, setPlaceholders] = useState<PlaceholderHit[]>([]);
  // Chữ mẫu người dùng đã đồng ý giữ: không hỏi lại trong phiên này.
  const accepted = useRef(new Set<string>());

  const returnPath = draftScope ? editorReturnPath(draftScope) : "/thiep-cua-toi";

  /** Trả true nếu bản nháp đã nằm trên máy. */
  function flushDraft() {
    return Boolean(draftScope && saveLocalDraft(draftScope, useEditorStore.getState().doc) !== null);
  }

  // Bấm Back từ trang Google có thể khôi phục nguyên trang này: đưa nút và cảnh báo về như cũ.
  useEffect(() => {
    const restored = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      keepLeaveWarning();
      setGoogleBusy(false);
    };
    window.addEventListener("pageshow", restored);
    return () => window.removeEventListener("pageshow", restored);
  }, []);

  async function publish() {
    if (busy) return;
    keepLeaveWarning();
    setOpen(true);
    setBusy(true);
    setError(undefined);
    setNeedsLogin(false);
    setPlaceholders([]);
    try {
      const payload = useEditorStore.getState().doc;
      const check = letterPayloadSchema.safeParse(payload);
      if (!check.success) throw new Error(check.error.issues[0].message);
      const left = findPlaceholders(payload);
      if (left.some((hit) => !accepted.current.has(`${hit.area}|${hit.text}`))) {
        setPlaceholders(left);
        return;
      }
      const target = useEditorStore.getState().published;
      if (target) await updateLetter(target.id, payload);
      else {
        const created = await createLetter(payload);
        setPublished({ id: created.id, slug: created.slug });
        // Tải lại trang vẫn mở đúng thiệp này để sửa tiếp, không tạo thiệp mới.
        window.history.replaceState(null, "", `/editor?id=${created.id}`);
        runCelebration("heart_rain", "medium");
      }
      markSaved(payload);
    } catch (cause) {
      if (cause instanceof AuthRequiredError) {
        flushDraft();
        setNeedsLogin(true);
      } else {
        setError(cause instanceof Error ? cause.message : "Xuất bản không được, hãy thử lại.");
      }
    } finally {
      setBusy(false);
    }
  }

  function publishAnyway() {
    for (const hit of placeholders) accepted.current.add(`${hit.area}|${hit.text}`);
    void publish();
  }

  async function loginWithGoogle() {
    if (googleBusy) return;
    // Chỉ bỏ cảnh báo "Rời trang?" khi bản nháp chắc chắn đã lưu.
    if (flushDraft()) allowLeave();
    setGoogleBusy(true);
    setError(undefined);
    try {
      const { error: oauthError } = await authBrowser().auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: callbackUrl(returnPath),
          queryParams: { prompt: "select_account" },
        },
      });
      if (oauthError) {
        keepLeaveWarning();
        setError("Chưa chuyển được sang Google, bạn hãy thử đăng nhập bằng email/tên đăng nhập.");
        setGoogleBusy(false);
      }
    } catch {
      keepLeaveWarning();
      setError("Chưa chuyển được sang Google, bạn hãy thử đăng nhập bằng email/tên đăng nhập.");
      setGoogleBusy(false);
    }
  }

  const reviewing = !busy && placeholders.length > 0;
  const title = busy
    ? "Đang lưu lá thư..."
    : reviewing
      ? "Còn chữ mẫu chưa sửa"
      : needsLogin
        ? "Đăng nhập để xuất bản thiệp"
        : error
          ? "Chưa lưu được"
          : "Lá thư đã sẵn sàng";

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Button type="button" onClick={() => void publish()} disabled={busy}>
        {published ? "Lưu thay đổi" : "Xuất bản"}
      </Button>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40" />
        <Dialog.Popup className="anim-pop fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-background p-5 shadow-xl">
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
            <Dialog.Close render={<Button variant="ghost" size="icon" aria-label="Đóng" />}>
              <X />
            </Dialog.Close>
          </div>

          {reviewing && (
            <div className="mt-3 space-y-3">
              <p className="text-sm text-muted-foreground">
                Người nhận sẽ thấy nguyên những chữ này trên thiệp in hoặc trang web:
              </p>
              <ul className="max-h-48 space-y-1.5 overflow-y-auto text-sm">
                {placeholders.map((hit) => (
                  <li key={`${hit.area}|${hit.text}`} className="rounded-md border bg-card px-3 py-2">
                    <span className="text-muted-foreground">{hit.area}: </span>
                    <strong className="break-words">{hit.text}</strong>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap justify-end gap-2">
                <Button type="button" variant="outline" onClick={publishAnyway}>
                  {published ? "Vẫn lưu" : "Vẫn xuất bản"}
                </Button>
                <Dialog.Close render={<Button type="button" />}>Quay lại sửa</Dialog.Close>
              </div>
            </div>
          )}

          {needsLogin && (
            <div className="mt-3 space-y-4">
              <p className="text-sm leading-relaxed text-muted-foreground">
                Bản nháp của bạn đã được lưu tự động trên máy. Đăng nhập để tạo link gửi người
                nhận, tải PDF in và xem câu trả lời của họ trong <strong>Thiệp của tôi</strong>.
              </p>
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
              <div className="space-y-2">
                {!inApp && (
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 w-full gap-2.5 bg-card text-foreground hover:bg-accent"
                    disabled={googleBusy}
                    onClick={loginWithGoogle}
                  >
                    {googleBusy ? (
                      <LoaderCircle
                        aria-hidden
                        className="size-4 animate-spin motion-reduce:animate-none"
                      />
                    ) : (
                      <GoogleMark />
                    )}
                    {googleBusy ? "Đang chuyển tới Google..." : "Tiếp tục với Google"}
                  </Button>
                )}
                <Link
                  href={loginPath(returnPath)}
                  onClick={flushDraft}
                  className={buttonVariants({
                    variant: inApp ? "default" : "ghost",
                    className: "h-10 w-full",
                  })}
                >
                  Đăng nhập bằng email / tên đăng nhập
                </Link>
              </div>
              {inApp && (
                <p className="text-xs text-muted-foreground">
                  Trình duyệt nhúng (Zalo, Messenger, Threads) chặn đăng nhập Google; bạn có thể
                  tạo tài khoản bằng tên đăng nhập ngay bên trên hoặc mở bằng Chrome/Safari.
                </p>
              )}
            </div>
          )}

          {!needsLogin && error && (
            <div className="mt-3 space-y-3">
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
              <div className="flex flex-wrap gap-2">
                {error.includes("Thiệp của tôi") && (
                  <a
                    href="/thiep-cua-toi"
                    target="_blank"
                    rel="noopener"
                    className={buttonVariants({ variant: "outline" })}
                  >
                    Mở Thiệp của tôi để xóa / sửa
                  </a>
                )}
                <Button type="button" onClick={() => void publish()}>
                  Thử lại
                </Button>
              </div>
            </div>
          )}

          {!busy && !reviewing && !needsLogin && !error && published && (
            <div className="mt-4 space-y-4">
              <SharePanel
                slug={published.slug}
                canvas={doc.canvas_data}
                envelopeColor={doc.web_config.envelopeColor}
                recipientName={doc.web_config.recipientName}
                defaultHideBackground={hideBackground}
              />
              <div className="space-y-2 rounded-lg border bg-accent p-3 text-sm">
                <p>
                  Thiệp đã được lưu vào tài khoản của bạn. Xem lượt mở, phản hồi và sửa thiệp
                  bất cứ lúc nào trong Thiệp của tôi. Mã QR trên thiệp giấy ngừng hoạt động sau
                  60 ngày.
                </p>
                <Link
                  href={`/thiep-cua-toi/${published.id}`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Mở trang chi tiết thiệp
                </Link>
              </div>
              <QuickReviewCard defaultName={doc.web_config.senderName} />
            </div>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
