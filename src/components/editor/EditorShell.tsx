"use client";

import {
  Check,
  ChevronDown,
  CircleHelp,
  Image as ImageIcon,
  LayoutTemplate,
  Palette,
  PenLine,
  QrCode,
  Redo2,
  Smile,
  Type,
  Undo2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type ComponentType } from "react";
import { BrandMark, BRAND_NAME } from "@/components/BrandMark";
import { PublishDialog } from "@/components/share/PublishDialog";
import { Button } from "@/components/ui/button";
import { isLeaveAllowed } from "@/lib/editor/leave-guard";
import {
  clearLocalDraft,
  draftStorageKey,
  formatDraftTime,
  loadLocalDraft,
  saveLocalDraft,
  type DraftScope,
  type StoredDraft,
} from "@/lib/editor/local-draft";
import { currentElements, useEditorStore } from "@/lib/editor/store";
import { cn } from "@/lib/utils";
import type { ElementType, FaceId } from "@/types/letter";
import { BackgroundPanel } from "./BackgroundPanel";
import { EditorCanvas } from "./EditorCanvas";
import { EditorGuide, readGuideDismissed, writeGuideDismissed, type GuideStep } from "./EditorGuide";
import { ElementToolbar } from "./ElementToolbar";
import { EnvelopePanel } from "./EnvelopePanel";
import { HandwritingPanel } from "./HandwritingPanel";
import { ImagePanel } from "./ImagePanel";
import { KitPreview } from "./print/KitPreview";
import { QrPanel } from "./QrPanel";
import { StickerPanel } from "./StickerPanel";
import { TemplatePanel } from "./TemplatePanel";
import { AddTextButton, TextPanel } from "./TextPanel";
import { inputClass } from "./ui";
import { WebEditor } from "./web/WebEditor";

type TabId =
  | "template"
  | "text"
  | "image"
  | "background"
  | "sticker"
  | "draw"
  | "qr";

const TABS: { id: TabId; label: string; icon: ComponentType; Panel: ComponentType }[] = [
  { id: "template", label: "Mẫu", icon: LayoutTemplate, Panel: TemplatePanel },
  {
    id: "text",
    label: "Chữ",
    icon: Type,
    Panel: () => (
      <div className="space-y-6">
        <AddTextButton />
        <TextPanel />
      </div>
    ),
  },
  { id: "image", label: "Ảnh", icon: ImageIcon, Panel: ImagePanel },
  { id: "background", label: "Nền", icon: Palette, Panel: BackgroundPanel },
  { id: "sticker", label: "Sticker", icon: Smile, Panel: StickerPanel },
  { id: "draw", label: "Vẽ tay", icon: PenLine, Panel: HandwritingPanel },
  { id: "qr", label: "Mã QR", icon: QrCode, Panel: QrPanel },
];

const BOARD_TOOLS: TabId[] = ["text", "image", "background", "sticker", "draw"];

/** Chọn một phần tử trên canvas thì mở đúng tab chỉnh thuộc tính của nó. */
const TAB_OF: Record<ElementType, TabId> = {
  text: "text",
  image: "image",
  svg_icon: "sticker",
  sticker_img: "sticker",
  handwriting: "draw",
  lined_area: "draw",
  qr_code: "qr",
};

const DESKTOP = "(min-width: 768px)";
function useDesktop() {
  return useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia(DESKTOP);
      query.addEventListener("change", notify);
      return () => query.removeEventListener("change", notify);
    },
    () => window.matchMedia(DESKTOP).matches,
    () => true,
  );
}

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

/** Phím tắt PC: Ctrl+Z/Y, Delete, mũi tên (Shift = 10px), Ctrl+D, Esc. */
function useShortcuts() {
  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (isTyping(event.target)) return;
      const state = useEditorStore.getState();
      const mod = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();
      const selected = currentElements(state).find((el) => el.id === state.selectedId);

      if (mod && key === "z") {
        event.preventDefault();
        if (event.shiftKey) state.redo();
        else state.undo();
      } else if (mod && key === "y") {
        event.preventDefault();
        state.redo();
      } else if (mod && key === "d" && selected && selected.type !== "qr_code") {
        event.preventDefault();
        state.duplicateElement(selected.id);
      } else if ((key === "delete" || key === "backspace") && selected && !selected.locked) {
        event.preventDefault();
        state.removeElement(selected.id);
      } else if (key === "escape") {
        state.setTool("select");
        state.select(null);
      } else if (key === "enter" && selected?.type === "text") {
        event.preventDefault();
        state.setEditingText(selected.id);
      } else if (key.startsWith("arrow") && selected && !selected.locked) {
        event.preventDefault();
        const step = event.shiftKey ? 10 : 1;
        const dx = key === "arrowleft" ? -step : key === "arrowright" ? step : 0;
        const dy = key === "arrowup" ? -step : key === "arrowdown" ? step : 0;
        state.updateElement(
          selected.id,
          { x: selected.x + dx, y: selected.y + dy },
          `nudge:${selected.id}`,
        );
      }
    };
    const up = (event: KeyboardEvent) => {
      if (event.key.startsWith("Arrow")) useEditorStore.getState().endCoalesce();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);
}

/** Hỏi lại trước khi rời trang nếu còn thay đổi chưa lưu. */
function useLeaveWarning() {
  const dirty = useEditorStore((s) => s.doc !== s.savedDoc);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      if (!isLeaveAllowed()) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
}

const DRAFT_DEBOUNCE_MS = 800;

/**
 * Tự động lưu bản nháp vào localStorage khi người dùng chỉnh sửa (tránh mất thiệp khi F5
 * hoặc chuyển qua trang đăng nhập Google), và xóa bản nháp khi đã Xuất bản / Lưu thay đổi.
 */
function useLocalDraft(scope: DraftScope, autoResume: boolean) {
  const doc = useEditorStore((s) => s.doc);
  const savedDoc = useEditorStore((s) => s.savedDoc);
  const published = useEditorStore((s) => s.published);
  const dirty = doc !== savedDoc;

  const scopeKey = draftStorageKey(scope);
  const initialScopeRef = useRef<DraftScope>(scope);
  const wasDirtyRef = useRef(false);
  const [loadedDraft, setLoadedDraft] = useState<{ key: string; draft: StoredDraft | null }>();
  const [draftSavedAt, setDraftSavedAt] = useState<number | null>(null);
  const [resumedNotice, setResumedNotice] = useState(false);

  const pendingDraft = !dirty && loadedDraft?.key === scopeKey ? loadedDraft.draft : null;

  // Kiểm tra xem trình duyệt có bản nháp hợp lệ chưa lưu cho đúng mẫu / id đang mở không.
  useEffect(() => {
    let active = true;
    initialScopeRef.current = scope;
    Promise.resolve().then(() => {
      if (!active) return;
      const state = useEditorStore.getState();
      if (state.doc !== state.savedDoc) {
        setLoadedDraft({ key: scopeKey, draft: null });
        return;
      }
      const found = loadLocalDraft(scope);
      const differs = found && JSON.stringify(found.doc) !== JSON.stringify(state.doc);
      if (autoResume && found) {
        if (differs) {
          state.commit(() => found.doc);
          setDraftSavedAt(found.savedAt);
          setResumedNotice(true);
        }
        setLoadedDraft({ key: scopeKey, draft: null });
        // Dọn tham số ?tiep-tuc=1 sau khi đã khôi phục để F5 sau này không tự bật lại.
        const url = new URL(window.location.href);
        if (url.searchParams.has("tiep-tuc")) {
          url.searchParams.delete("tiep-tuc");
          window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
        }
        return;
      }
      setLoadedDraft({ key: scopeKey, draft: differs ? found : null });
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ kiểm tra lại khi đổi khóa scope
  }, [scopeKey, autoResume]);

  // Tự lưu (debounce 800ms + flush ngay khi ẩn tab/đóng trang) và dọn nháp khi đã lưu lên server.
  useEffect(() => {
    const activeScope: DraftScope = published ? { kind: "edit", id: published.id } : scope;

    if (!dirty) {
      if (wasDirtyRef.current) {
        clearLocalDraft(initialScopeRef.current);
        clearLocalDraft(activeScope);
        wasDirtyRef.current = false;
        Promise.resolve().then(() => {
          setDraftSavedAt(null);
          setResumedNotice(false);
        });
      }
      return;
    }

    wasDirtyRef.current = true;

    const flush = () => {
      const state = useEditorStore.getState();
      if (state.doc === state.savedDoc) return;
      const target: DraftScope = state.published
        ? { kind: "edit", id: state.published.id }
        : scope;
      const ts = saveLocalDraft(target, state.doc);
      if (ts !== null) setDraftSavedAt(ts);
    };

    const timer = window.setTimeout(flush, DRAFT_DEBOUNCE_MS);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- scope được theo dõi qua scopeKey
  }, [doc, dirty, published, scopeKey]);

  function restoreDraft() {
    if (!pendingDraft) return;
    const restored = pendingDraft;
    useEditorStore.getState().commit(() => restored.doc);
    setDraftSavedAt(restored.savedAt);
    setLoadedDraft({ key: scopeKey, draft: null });
  }

  function dismissDraft() {
    clearLocalDraft(scope);
    setLoadedDraft({ key: scopeKey, draft: null });
  }

  return {
    dirty,
    pendingDraft,
    draftSavedAt,
    resumedNotice,
    dismissResumedNotice: () => setResumedNotice(false),
    restoreDraft,
    dismissDraft,
  };
}

function HistoryButtons() {
  const canUndo = useEditorStore((s) => s.past.length > 0);
  const canRedo = useEditorStore((s) => s.future.length > 0);
  const { undo, redo } = useEditorStore.getState();
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Hoàn tác (Ctrl+Z)"
        title="Hoàn tác (Ctrl+Z)"
        disabled={!canUndo}
        onClick={undo}
      >
        <Undo2 />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Làm lại (Ctrl+Y)"
        title="Làm lại (Ctrl+Y)"
        disabled={!canRedo}
        onClick={redo}
      >
        <Redo2 />
      </Button>
    </>
  );
}

type Mode = "print" | "web";
const MODES: { value: Mode; label: string }[] = [
  { value: "print", label: "Bản in" },
  { value: "web", label: "Trang web" },
];

/** Hai tab lớn của trình thiết kế (SRS 2.3). */
function ModeSwitch({ mode, onChange }: { mode: Mode; onChange: (mode: Mode) => void }) {
  return (
    <div role="group" aria-label="Phần đang thiết kế" className="flex border-b bg-card px-3 py-1.5">
      <div className="mx-auto flex w-full max-w-sm rounded-lg bg-muted p-0.5">
        {MODES.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={mode === value}
            onClick={() => onChange(value)}
            className="flex-1 rounded-md py-1.5 text-sm font-medium aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Các màn con của "Bản in" (SRS 2.3). Hai mặt thiệp dùng chung bộ công cụ canvas. */
type PrintView = FaceId | "envelope" | "kit";
const PRINT_VIEWS: { value: PrintView; label: string }[] = [
  { value: "front", label: "Mặt trước" },
  { value: "inside", label: "Mặt sau + QR" },
  { value: "envelope", label: "Phong bì" },
  { value: "kit", label: "Xem cả bộ" },
];

function PrintViewSwitch({
  view,
  onChange,
}: {
  view: PrintView;
  onChange: (view: PrintView) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Phần bản in"
      className="flex shrink-0 gap-1 border-b bg-card px-2 py-1.5 md:justify-center"
    >
      {PRINT_VIEWS.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={view === value}
          onClick={() => onChange(value)}
          className="flex-auto rounded-md border px-1.5 py-1.5 text-xs whitespace-nowrap aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:font-medium aria-pressed:text-primary md:flex-none md:px-4 md:text-sm"
        >
          {label}
        </button>
      ))}
    </div>
  );
}

const DEFAULT_DRAFT_SCOPE: DraftScope = { kind: "new", template: "confession" };

export function EditorShell({
  draftScope = DEFAULT_DRAFT_SCOPE,
  autoResume = false,
}: {
  draftScope?: DraftScope;
  autoResume?: boolean;
}) {
  const desktop = useDesktop();
  const [mode, setMode] = useState<Mode>("print");
  const [extraView, setExtraView] = useState<"envelope" | "kit" | null>(null);
  const face = useEditorStore((s) => s.face);
  const printView: PrintView = extraView ?? face;
  const [tab, setTab] = useState<TabId>("template");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(() => !readGuideDismissed());
  const boardId = useEditorStore((s) => s.boardId);
  const published = useEditorStore((s) => s.published);
  const title = useEditorStore((s) => s.doc.title);
  const selectedType = useEditorStore(
    (s) => currentElements(s).find((el) => el.id === s.selectedId)?.type,
  );
  useShortcuts();
  useLeaveWarning();
  const {
    dirty,
    pendingDraft,
    draftSavedAt,
    resumedNotice,
    dismissResumedNotice,
    restoreDraft,
    dismissDraft,
  } = useLocalDraft(draftScope, autoResume);

  // Chọn phần tử trên canvas thì chuyển sang tab thuộc tính tương ứng.
  const [lastSelectedType, setLastSelectedType] = useState(selectedType);
  if (selectedType !== lastSelectedType) {
    setLastSelectedType(selectedType);
    if (selectedType) setTab(TAB_OF[selectedType]);
  }

  function openTab(id: TabId) {
    // Rời tab Vẽ tay thì trở lại chế độ chọn để không vẽ nhầm.
    if (id !== "draw") useEditorStore.getState().setTool("select");
    if (!desktop && id === tab) setSheetOpen((open) => !open);
    else setSheetOpen(true);
    setTab(id);
  }

  /** Rời canvas thì bỏ chọn, để phím Delete hay mũi tên không sửa vật thể đang bị ẩn. */
  function leaveCanvas() {
    const state = useEditorStore.getState();
    state.setTool("select");
    state.select(null);
    state.setEditingText(null);
    setSheetOpen(false);
  }

  function changeMode(next: Mode) {
    leaveCanvas();
    setMode(next);
  }

  function changeView(next: PrintView) {
    if (next === "envelope" || next === "kit") {
      leaveCanvas();
      setExtraView(next);
    } else {
      setExtraView(null);
      if (next === "front") useEditorStore.getState().setTool("select");
      useEditorStore.getState().setFace(next);
    }
  }

  // Thiết kế khung tự do dùng lại chính trình soạn thiệp, bỏ công cụ chỉ dành cho bản in.
  // Mặt trước là bìa thiệp nên ẩn tab Vẽ tay (chỉ dùng Vẽ tay ở Mặt sau + QR hoặc Khung tự do).
  const designing = boardId !== null;
  const tools = designing
    ? TABS.filter((t) => BOARD_TOOLS.includes(t.id))
    : face === "front"
      ? TABS.filter((t) => t.id !== "draw")
      : TABS;
  const active = tools.find((t) => t.id === tab) ?? tools[0];
  const printing = mode === "print" && !designing;
  const onCard = designing || (printing && extraView === null);
  const showPanel = onCard && (desktop || sheetOpen);
  const guideStep: GuideStep =
    mode === "web" ? "web" : extraView === "kit" || extraView === "envelope" ? "kit" : "card";

  function toggleGuide(next: boolean) {
    setGuideOpen(next);
    writeGuideDismissed(!next);
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="flex items-center gap-2 border-b bg-card px-3 py-2">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-1.5 font-playfair text-lg font-semibold text-primary"
          aria-label="Về trang chủ"
        >
          <BrandMark className="size-6 shrink-0" />
          <span>{BRAND_NAME}</span>
        </Link>
        <input
          className={cn(inputClass, "hidden max-w-xs md:block")}
          aria-label="Tên lá thư"
          placeholder="Tên lá thư"
          maxLength={120}
          value={title}
          onChange={(event) => useEditorStore.getState().setTitle(event.target.value, "title")}
          onBlur={useEditorStore.getState().endCoalesce}
        />
        <div className="ml-auto flex items-center gap-1">
          {dirty && draftSavedAt !== null && (
            <span
              role="status"
              className="hidden items-center gap-1 pr-1.5 text-xs text-muted-foreground sm:inline-flex"
              title={`Đã tự lưu nháp trên trình duyệt (${formatDraftTime(draftSavedAt)})`}
            >
              <Check aria-hidden className="size-3.5 text-primary/70" />
              Đã lưu nháp
            </span>
          )}
          <Button
            type="button"
            variant={guideOpen ? "secondary" : "ghost"}
            size="icon"
            aria-label="Gợi ý cách làm thiệp"
            title="Gợi ý cách làm thiệp"
            aria-pressed={guideOpen}
            onClick={() => toggleGuide(!guideOpen)}
          >
            <CircleHelp />
          </Button>
          <HistoryButtons />
          <PublishDialog draftScope={draftScope} />
        </div>
      </header>

      {resumedNotice && (
        <div
          role="status"
          className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-accent px-3 py-1.5 text-xs sm:text-sm"
        >
          <p className="text-foreground">
            Đã khôi phục bản nháp của bạn — bấm <strong>Xuất bản</strong> để lưu và nhận link gửi người nhận.
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={dismissResumedNotice}
          >
            Đã hiểu
          </Button>
        </div>
      )}

      {pendingDraft && (
        <div
          role="status"
          className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b bg-accent px-3 py-1.5 text-xs sm:text-sm"
        >
          <p className="text-foreground">
            Có bản nháp lưu trên máy{" "}
            <span className="text-muted-foreground">({formatDraftTime(pendingDraft.savedAt)})</span>.
          </p>
          <div className="flex items-center gap-1.5">
            <Button type="button" size="sm" className="h-8 px-2.5 text-xs" onClick={restoreDraft}>
              Khôi phục
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 px-2.5 text-xs"
              onClick={dismissDraft}
            >
              Bỏ qua
            </Button>
          </div>
        </div>
      )}

      {designing ? (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b bg-accent px-3 py-1.5">
          <p className="text-sm font-medium">Đang thiết kế khung tự do của trang web</p>
          <Button
            type="button"
            size="sm"
            className="h-9"
            onClick={() => {
              setSheetOpen(false);
              useEditorStore.getState().setBoard(null);
            }}
          >
            <Check /> Xong
          </Button>
        </div>
      ) : (
        <ModeSwitch mode={mode} onChange={changeMode} />
      )}

      {!designing && guideOpen && (
        <EditorGuide
          desktop={desktop}
          activeStep={guideStep}
          published={Boolean(published)}
          onGoCard={() => {
            setMode("print");
            changeView("front");
          }}
          onGoWeb={() => changeMode("web")}
          onGoKit={() => {
            setMode("print");
            changeView("kit");
          }}
          onDismiss={() => toggleGuide(false)}
        />
      )}

      {/* Giữ nguyên tab Trang web khi vào màn thiết kế khung, để quay lại đúng chỗ. */}
      {mode === "web" && (
        <div className={cn("flex min-h-0 flex-1 flex-col", designing && "hidden")}>
          <WebEditor desktop={desktop} />
        </div>
      )}
      {printing && <PrintViewSwitch view={printView} onChange={changeView} />}
      {printing && extraView === "kit" && <KitPreview />}
      {printing && extraView === "envelope" && (
        <div className="min-h-0 flex-1 overflow-y-auto bg-canvas p-3 pb-[max(1rem,env(safe-area-inset-bottom))] md:p-6">
          <div className="mx-auto max-w-md rounded-lg border bg-card p-4">
            <EnvelopePanel />
          </div>
        </div>
      )}

      <div
        className={cn("flex min-h-0 flex-1", !desktop && "flex-col", !onCard && "hidden")}
      >
        {desktop && (
          <nav
            aria-label="Công cụ"
            className="flex w-20 shrink-0 flex-col gap-1 border-r bg-card p-2"
          >
            {tools.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={active.id === id}
                onClick={() => openTab(id)}
                className="flex flex-col items-center gap-1 rounded-md px-1 py-2 text-xs hover:bg-accent aria-pressed:bg-accent aria-pressed:text-primary"
              >
                <Icon />
                {label}
              </button>
            ))}
          </nav>
        )}

        {showPanel && (
          <aside
            aria-label={active.label}
            className={cn(
              "overflow-y-auto bg-card p-4",
              desktop
                ? "w-80 shrink-0 border-r"
                : // Nằm trong luồng bố cục, dưới canvas: canvas tự thu lại nên phần tử đang chọn
                  // luôn nhìn thấy (AC-18.10).
                  "order-last h-[40dvh] shrink-0 rounded-t-2xl border-t shadow-[0_-8px_24px_rgba(0,0,0,0.12)]",
            )}
          >
            {!desktop && (
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="mb-2 flex w-full items-center justify-center gap-1 text-xs text-muted-foreground"
                aria-label="Thu gọn bảng công cụ"
              >
                <ChevronDown className="size-4" /> {active.label}
              </button>
            )}
            <active.Panel />
          </aside>
        )}

        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          {desktop && (
            <div className="flex min-h-12 items-center border-b bg-card px-3 py-1.5">
              <ElementToolbar className="ml-auto" />
            </div>
          )}
          <EditorCanvas hideControls={!desktop && sheetOpen} />
          {!desktop && !sheetOpen && (
            // Thanh nổi trên điện thoại, chỉ hiện khi đang chọn một thành phần.
            <ElementToolbar
              onOpenProperties={() => selectedType && openTab(TAB_OF[selectedType])}
              className="mx-2 mb-2 rounded-xl border bg-card px-1 shadow-md empty:hidden"
            />
          )}
        </main>
      </div>

      {!desktop && onCard && (
        <nav
          aria-label="Công cụ"
          className="flex h-16 shrink-0 items-stretch border-t bg-card pb-[env(safe-area-inset-bottom)]"
        >
          {tools.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={sheetOpen && active.id === id}
              onClick={() => openTab(id)}
              className="flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] whitespace-nowrap aria-pressed:text-primary"
            >
              <Icon />
              {label}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
