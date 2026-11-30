"use client";

import {
  ChevronLeft,
  ChevronRight,
  List,
  Maximize2,
  Minimize2,
  Music,
  Palette,
  X,
} from "lucide-react";
import { useEffect, useState, useSyncExternalStore, type FocusEvent } from "react";
import { Button } from "@/components/ui/button";
import { neighborSectionId, sectionProblems } from "@/lib/editor/web-editor-state";
import { nextDemo, type DemoTarget, type EffectDemo } from "@/lib/effect-demo";
import { useEditorStore } from "@/lib/editor/store";
import { webConfigSchema } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { SECTION_LABELS } from "@/lib/web-sections";
import type { WebSection } from "@/types/letter";
import { AudioPanel } from "../AudioPanel";
import { Toggle } from "../ui";
import { SectionFields } from "./SectionFields";
import { SectionList } from "./SectionList";
import { StylePicker } from "./StylePicker";
import { WebPreview } from "./WebPreview";

const PANEL_TABS = [
  { id: "section", label: "Phần đang chọn" },
  { id: "style", label: "Phong cách" },
  { id: "music", label: "Nhạc nền" },
] as const;
type PanelTab = (typeof PANEL_TABS)[number]["id"];
/** Nội dung bảng trượt trên điện thoại: ba tab trên, thêm danh sách phần. */
type SheetView = PanelTab | "outline";

const WIDE = "(min-width: 1024px)";
function useWide() {
  return useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia(WIDE);
      query.addEventListener("change", notify);
      return () => query.removeEventListener("change", notify);
    },
    () => window.matchMedia(WIDE).matches,
    () => true,
  );
}

/** Chiều cao phần bị bàn phím che (iOS không thu nhỏ trang khi mở bàn phím). */
function useKeyboardInset() {
  const [inset, setInset] = useState(0);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const update = () => {
      const covered = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      setInset(covered);
      const active = document.activeElement;
      if (covered > 0 && active instanceof HTMLElement && active.matches("input, textarea")) {
        // Chờ phần đệm mới được vẽ rồi mới cuộn ô đang gõ vào giữa.
        requestAnimationFrame(() => active.scrollIntoView({ block: "center" }));
      }
    };
    viewport.addEventListener("resize", update);
    return () => viewport.removeEventListener("resize", update);
  }, []);
  return inset;
}

/** Ô gõ chữ (mở bàn phím), không tính ô tích, thanh kéo, ô chọn tệp. */
const opensKeyboard = (target: EventTarget) =>
  target instanceof HTMLTextAreaElement ||
  (target instanceof HTMLInputElement &&
    ["text", "url", "number", "search", "email"].includes(target.type));

function Tabs({ value, onChange }: { value: PanelTab; onChange: (id: PanelTab) => void }) {
  return (
    <div role="group" aria-label="Nhóm tùy chỉnh" className="flex shrink-0 gap-1 border-b bg-card p-1.5">
      {PANEL_TABS.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className="min-h-10 flex-1 rounded-md px-1.5 text-sm hover:bg-accent aria-pressed:bg-accent aria-pressed:font-medium aria-pressed:text-primary"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** Lỗi kiểm tra dữ liệu; lỗi thuộc một phần thì bấm để nhảy tới phần đó (AC-19.7). */
function Problems({ onJump }: { onJump: (id: string) => void }) {
  const config = useEditorStore((s) => s.doc.web_config);
  const check = webConfigSchema.safeParse(config);
  if (check.success) return null;
  const sections = config.sections ?? [];
  return (
    <ul role="alert" className="shrink-0 space-y-1 text-sm text-destructive">
      {sectionProblems(check.error.issues, sections).map(({ message, sectionId }) => {
        const section = sections.find((s) => s.id === sectionId);
        return (
          <li key={`${sectionId}|${message}`}>
            {section ? (
              <button
                type="button"
                className="min-h-9 text-left underline underline-offset-2"
                onClick={() => onJump(section.id)}
              >
                {SECTION_LABELS[section.type]}: {message}
              </button>
            ) : (
              message
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Ô sửa một phần: công tắc hiện/ẩn và các trường của phần đó. */
function SectionEditor({ section }: { section: WebSection }) {
  return (
    <div className="space-y-4">
      <h2 className="font-semibold">{SECTION_LABELS[section.type]}</h2>
      <Toggle
        label="Hiện phần này trên trang"
        checked={section.enabled}
        onChange={(checked) => useEditorStore.getState().toggleWebSection(section.id, checked)}
      />
      <div className="space-y-3">
        <SectionFields key={section.id} section={section} />
      </div>
    </div>
  );
}

function PanelBody({
  tab,
  section,
  onTry,
}: {
  tab: PanelTab;
  section: WebSection | undefined;
  onTry: (target: DemoTarget) => void;
}) {
  if (tab === "style") return <StylePicker onTry={onTry} />;
  if (tab === "music") {
    return (
      <div className="space-y-4">
        <AudioPanel />
        <p className="rounded-lg border bg-accent/40 px-3 py-2.5 text-xs text-muted-foreground">
          Tên người nhận, người gửi, màu phong bì & dấu sáp được chỉnh tập trung 1 lần ở mục{" "}
          <strong className="text-foreground">Bản in → Phong bì</strong>.
        </p>
      </div>
    );
  }
  return section ? (
    <SectionEditor section={section} />
  ) : (
    <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
      Bấm một phần trên trang xem trước, hoặc chọn trong danh sách các phần, để sửa.
    </p>
  );
}

/**
 * Tab "Trang web" (FR-19): khung xem trước là chính, bấm vào một phần để sửa.
 * >= 1024px: dàn trang | xem trước | bảng thuộc tính. 768-1023px: dàn trang mở bằng "Các phần".
 * Điện thoại: xem trước chiếm màn hình, bảng trượt nửa hoặc toàn màn hình.
 */
export function WebEditor({ desktop }: { desktop: boolean }) {
  const wide = useWide();
  const [tab, setTab] = useState<PanelTab>("section");
  const [openId, setOpenId] = useState<string | null>(null);
  const [outlineOpen, setOutlineOpen] = useState(false);
  const [sheet, setSheet] = useState<SheetView | null>(null);
  const [full, setFull] = useState(false);
  // Tăng lên để xem trước cuộn lại tới phần đang sửa dù id không đổi.
  const [focusSeq, setFocusSeq] = useState(0);
  const [demo, setDemo] = useState<EffectDemo>();
  const sections = useEditorStore((s) => s.doc.web_config.sections);
  const section = sections?.find((x) => x.id === openId);
  const focusId = section?.id ?? null;
  const keyboard = useKeyboardInset();

  function open(id: string) {
    setOpenId(id);
    setTab("section");
    setSheet("section");
    setOutlineOpen(false);
  }

  function closeSheet() {
    setSheet(null);
    setFull(false);
    setFocusSeq((n) => n + 1);
  }

  function tryEffect(target: DemoTarget) {
    setDemo((previous) => nextDemo(previous, target));
    // Điện thoại: thu bảng về nửa màn hình để thấy hiệu ứng.
    setFull(false);
  }

  const preview = (
    <WebPreview
      focusId={focusId}
      focusSeq={focusSeq}
      demo={demo}
      onSelectSection={open}
      compact={!desktop}
    />
  );
  const announce = (
    <p aria-live="polite" className="sr-only">
      {section ? `Đang sửa: ${SECTION_LABELS[section.type]}` : ""}
    </p>
  );

  if (desktop) {
    const outline = <SectionList openId={focusId} onOpen={open} />;
    return (
      <div className="relative flex min-h-0 flex-1">
        {announce}
        {/* Thứ tự DOM (cũng là thứ tự focus): dàn trang, bảng thuộc tính, xem trước (AC-19.8). */}
        {(wide || outlineOpen) && (
          <aside
            aria-label="Các phần của trang web"
            className={cn(
              "order-1 w-80 shrink-0 overflow-y-auto border-r bg-card p-3",
              !wide && "absolute inset-y-0 left-0 z-20 shadow-xl",
            )}
          >
            {!wide && (
              <Button
                type="button"
                variant="ghost"
                className="mb-2 h-10 w-full"
                onClick={() => setOutlineOpen(false)}
              >
                <X /> Đóng danh sách
              </Button>
            )}
            {outline}
          </aside>
        )}
        <aside
          aria-label="Bảng thuộc tính"
          className={cn("order-3 flex shrink-0 flex-col border-l bg-card", wide ? "w-96" : "w-80")}
        >
          {!wide && (
            <Button
              type="button"
              variant="outline"
              className="m-1.5 mb-0 h-10"
              aria-expanded={outlineOpen}
              onClick={() => setOutlineOpen((value) => !value)}
            >
              <List /> Các phần
            </Button>
          )}
          <Tabs value={tab} onChange={setTab} />
          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-4">
            <Problems onJump={open} />
            <PanelBody tab={tab} section={section} onTry={tryEffect} />
            {/* Thư chưa có trang cuộn: nút tạo trang và các khối tương tác nằm trong dàn trang. */}
            {!sections?.length && !wide && tab === "section" && outline}
          </div>
        </aside>
        <div className="order-2 flex min-w-0 flex-1 flex-col">{preview}</div>
      </div>
    );
  }

  const title =
    sheet === "outline"
      ? "Các phần"
      : sheet === "style"
        ? "Phong cách"
        : sheet === "music"
          ? "Nhạc nền"
          : "Sửa phần";
  const previous = section && sections ? neighborSectionId(sections, section.id, -1) : null;
  const next = section && sections ? neighborSectionId(sections, section.id, 1) : null;

  function expandForTyping(event: FocusEvent) {
    if (opensKeyboard(event.target)) setFull(true);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {announce}
      {sheet && (
        <section
          aria-label={title}
          className={cn(
            "order-2 flex min-h-0 flex-col rounded-t-2xl border-t bg-card shadow-[0_-8px_24px_rgba(0,0,0,0.12)]",
            full ? "flex-1" : "h-[48dvh] shrink-0",
          )}
        >
          <div className="flex shrink-0 items-center gap-1 border-b px-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-11"
              aria-label={full ? "Thu còn nửa màn hình" : "Mở toàn màn hình"}
              onClick={() => setFull((value) => !value)}
            >
              {full ? <Minimize2 /> : <Maximize2 />}
            </Button>
            <p className="min-w-0 flex-1 truncate text-center text-sm font-medium">{title}</p>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-11"
              aria-label="Đóng bảng sửa"
              onClick={closeSheet}
            >
              <X />
            </Button>
          </div>
          <div
            className="min-h-0 flex-1 space-y-6 overflow-y-auto p-4"
            style={{ paddingBottom: keyboard + 16 }}
            onFocus={expandForTyping}
          >
            <Problems onJump={open} />
            {sheet === "outline" ? (
              <SectionList openId={focusId} onOpen={open} />
            ) : (
              <PanelBody tab={sheet} section={section} onTry={tryEffect} />
            )}
          </div>
          {sheet === "section" && section && (
            <div className="flex shrink-0 gap-2 border-t px-3 py-1.5">
              <Button
                type="button"
                variant="outline"
                className="h-11 flex-1"
                disabled={!previous}
                onClick={() => previous && open(previous)}
              >
                <ChevronLeft /> Phần trước
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-11 flex-1"
                disabled={!next}
                onClick={() => next && open(next)}
              >
                Phần sau <ChevronRight />
              </Button>
            </div>
          )}
        </section>
      )}
      <nav
        aria-label="Công cụ trang web"
        className="order-3 flex shrink-0 border-t bg-card pb-[env(safe-area-inset-bottom)]"
      >
        {(
          [
            ["outline", "Các phần", List],
            ["style", "Phong cách", Palette],
            ["music", "Nhạc", Music],
          ] as const
        ).map(([view, label, Icon]) => (
          <button
            key={view}
            type="button"
            aria-pressed={sheet === view}
            onClick={() => (sheet === view ? closeSheet() : setSheet(view))}
            className="flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs aria-pressed:text-primary"
          >
            <Icon className="size-5" />
            {label}
          </button>
        ))}
      </nav>
      {/* Ẩn chứ không gỡ khi bảng mở toàn màn hình, để iframe không phải tải lại. */}
      <div className={cn("order-1 flex min-h-0 flex-1 flex-col", sheet && full && "hidden")}>
        {preview}
      </div>
    </div>
  );
}
