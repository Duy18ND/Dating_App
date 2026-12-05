import { CuteLoader } from "@/components/cute/CuteLoader";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PreviewSandbox } from "@/components/viewer/PreviewSandbox";
import { buildPreviewLetter, resolvePreviewTemplate } from "@/lib/preview-samples";
import { sanitizeRecipient } from "@/lib/recipient";
import { findTemplate, TEMPLATE_LIBRARY } from "@/lib/templates";

// Các mẫu biết trước lúc build: dựng sẵn khung tĩnh, chỉ phần đọc ?to= chạy lúc có request.
export function generateStaticParams() {
  return TEMPLATE_LIBRARY.map((template) => ({ mau: template.id }));
}

export async function generateMetadata({ params }: PageProps<"/xem-thu/[mau]">): Promise<Metadata> {
  const { mau } = await params;
  const id = resolvePreviewTemplate(mau);
  if (!id) return { title: "Không tìm thấy mẫu xem thử" };
  const letter = buildPreviewLetter(id);
  return {
    title: `Xem thử: ${letter.title} · Thư Nhỏ`,
    description: "Trang xem thử trải nghiệm mở phong bì và lướt đọc trang web bày tỏ.",
  };
}

export default function PreviewTemplatePage(props: PageProps<"/xem-thu/[mau]">) {
  return (
    <Suspense fallback={<CuteLoader label="Đang mở thư..." />}>
      <Preview {...props} />
    </Suspense>
  );
}

async function Preview({ params, searchParams }: PageProps<"/xem-thu/[mau]">) {
  const [{ mau }, query] = await Promise.all([params, searchParams]);
  const id = resolvePreviewTemplate(mau);
  if (!id) notFound();

  const recipient = sanitizeRecipient(query.to);
  const letter = buildPreviewLetter(id, new Date());
  const type = findTemplate(id)!.type;
  // key: đổi mẫu thì làm mới phong cách đang chọn, không mang theo phong cách của mẫu trước.
  return <PreviewSandbox key={id} letter={letter} templateType={type} recipient={recipient} />;
}
