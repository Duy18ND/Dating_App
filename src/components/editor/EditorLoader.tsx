"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CuteLoader } from "@/components/cute/CuteLoader";
import { buttonVariants } from "@/components/ui/button";
import { AuthRequiredError, getMyLetter } from "@/lib/client/api";
import type { DraftScope } from "@/lib/editor/local-draft";
import { useEditorStore } from "@/lib/editor/store";
import { loginPath } from "@/lib/safe-redirect";
import { createReadyLetterFromTemplate, findTemplate } from "@/lib/templates";
import { EditorShell } from "./EditorShell";

/**
 * ?template=<loại>: bắt đầu từ mẫu (dùng thử không cần đăng nhập).
 * ?id=<id thiệp>: mở lại thiệp của chính mình để sửa; lần lưu sau cập nhật đúng thiệp đó
 * (giữ slug) nên mã QR đã in vẫn dùng được.
 */
export function EditorLoader() {
  const query = useSearchParams();
  const letterId = query.get("id");
  const autoResume = query.get("tiep-tuc") === "1";
  // Id mẫu trong thư viện (FR-21); tên dịp cũ vẫn trỏ về mẫu mặc định của dịp.
  const template = findTemplate(query.get("template"))?.id ?? "confession";
  const key = letterId ? `id:${letterId}` : `template:${template}`;
  const [loaded, setLoaded] = useState<{ key: string; error?: string; needsLogin?: boolean }>();

  // Vừa xuất bản xong, URL đổi sang ?id= của chính tài liệu đang mở. Không được tải lại:
  // tải lại sẽ gỡ trình soạn, đóng mất hộp thoại có link, mã QR và nút PDF.
  const publishedId = useEditorStore((s) => s.published?.id);
  const justPublished = Boolean(loaded && !loaded.error && letterId && letterId === publishedId);
  if (justPublished && loaded && loaded.key !== key) setLoaded({ key });

  useEffect(() => {
    if (justPublished) return;
    let active = true;
    const done = (error?: string, needsLogin?: boolean) =>
      active && setLoaded({ key, error, needsLogin });
    const { load } = useEditorStore.getState();
    const task = letterId
      ? getMyLetter(letterId).then((letter) => {
          if (!active) return;
          const { template_type, title, canvas_data, web_config } = letter;
          load({ template_type, title, canvas_data, web_config }, { id: letter.id, slug: letter.slug });
        })
      : Promise.resolve().then(() => active && load(createReadyLetterFromTemplate(template)));
    task.then(
      () => done(),
      (cause: Error) => done(cause.message, cause instanceof AuthRequiredError),
    );
    return () => {
      active = false;
    };
  }, [key, letterId, template, justPublished]);

  if (loaded?.key !== key && !justPublished) {
    return <CuteLoader label="Đang mở trình thiết kế..." />;
  }
  if (loaded?.error) {
    return (
      <main className="mx-auto max-w-md space-y-4 px-4 py-16 text-center">
        <p role="alert">{loaded.error}</p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {loaded.needsLogin && letterId && (
            <Link
              href={loginPath(`/editor?id=${encodeURIComponent(letterId)}`)}
              className={buttonVariants()}
            >
              Đăng nhập để mở thiệp
            </Link>
          )}
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Về trang chủ
          </Link>
        </div>
      </main>
    );
  }
  const draftScope: DraftScope = letterId
    ? { kind: "edit", id: letterId }
    : { kind: "new", template };
  return <EditorShell draftScope={draftScope} autoResume={autoResume} />;
}
