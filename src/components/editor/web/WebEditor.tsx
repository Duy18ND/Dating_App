"use client";

import { ArrowLeft, ChevronDown, ChevronUp, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useEditorStore } from "@/lib/editor/store";
import { cn } from "@/lib/utils";
import { SECTION_LABELS } from "@/lib/web-sections";
import type { WebSection } from "@/types/letter";
import { AudioPanel } from "../AudioPanel";
import { Toggle } from "../ui";
import { WebProblems } from "../WebPanel";
import { SectionFields } from "./SectionFields";
import { SectionList } from "./SectionList";
import { StylePicker } from "./StylePicker";
import { WebPreview } from "./WebPreview";

const TABS = [
  { id: "content", label: "Nội dung" },
  { id: "style", label: "Phong cách" },
  { id: "letter", label: "Nhạc nền" },
] as const;
type TabId = (typeof TABS)[number]["id"];

function Tabs({ value, onChange }: { value: TabId; onChange: (id: TabId) => void }) {
  return (
    <div role="group" aria-label="Nhóm tùy chỉnh" className="flex shrink-0 gap-1 border-b bg-card p-1.5">
      {TABS.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className="min-h-10 flex-1 rounded-md px-2 text-sm hover:bg-accent aria-pressed:bg-accent aria-pressed:font-medium aria-pressed:text-primary"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function TabBody({
  tab,
  openId,
  onOpen,
}: {
  tab: TabId;
  openId: string | null;
  onOpen: (id: string) => void;
}) {
  return (
    <>
      {tab === "content" && <SectionList openId={openId} onOpen={onOpen} />}
      {tab === "style" && <StylePicker />}
      {tab === "letter" && (
        <div className="space-y-4">
          <AudioPanel />
          <p className="rounded-lg border bg-accent/40 px-3 py-2.5 text-xs text-muted-foreground">
            Tên người nhận, người gửi, màu phong bì & dấu sáp được chỉnh tập trung 1 lần ở mục{" "}
            <strong className="text-foreground">Bản in → Phong bì</strong>.
          </p>
        </div>
      )}
      <WebProblems />
    </>
  );
}

/** Ô sửa một phần: tiêu đề, công tắc hiện/ẩn và các trường của phần đó. */
function SectionEditor({
  section,
  onClose,
  closeLabel,
  closeIcon: CloseIcon,
}: {
  section: WebSection;
  onClose: () => void;
  closeLabel: string;
  closeIcon: typeof X;
}) {
  const label = SECTION_LABELS[section.type];
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-10 shrink-0"
          aria-label={closeLabel}
          title={closeLabel}
          onClick={onClose}
        >
          <CloseIcon />
        </Button>
        <h2 className="min-w-0 flex-1 truncate font-semibold">{label}</h2>
      </div>
      <Toggle
        label="Hiện phần này trên trang"
        checked={section.enabled}
        onChange={(checked) => useEditorStore.getState().toggleWebSection(section.id, checked)}
      />
      <div className="space-y-3">
        <SectionFields section={section} />
      </div>
    </div>
  );
}

/**
 * Tab "Trang web": khung xem trước là chính, bấm vào một phần để sửa.
 * PC: danh sách phần | xem trước | ô sửa. Điện thoại: xem trước ở trên, bảng sửa ở dưới.
 */
export function WebEditor({ desktop }: { desktop: boolean }) {
  const [tab, setTab] = useState<TabId>("content");
  const [openId, setOpenId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(true);
  const section = useEditorStore((s) => s.doc.web_config.sections?.find((x) => x.id === openId));
  const focusId = section ? section.id : null;

  function open(id: string) {
    setTab("content");
    setOpenId(id);
    setSheetOpen(true);
  }

  const preview = <WebPreview focusId={focusId} onSelectSection={open} compact={!desktop} />;

  if (desktop) {
    return (
      <div className="flex min-h-0 flex-1">
        <aside aria-label="Các phần của trang web" className="flex w-80 shrink-0 flex-col border-r bg-card">
          <Tabs value={tab} onChange={setTab} />
          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-4">
            <TabBody tab={tab} openId={focusId} onOpen={open} />
          </div>
        </aside>
        {preview}
        {section && tab === "content" && (
          <aside aria-label={`Sửa phần ${SECTION_LABELS[section.type]}`} className="w-96 shrink-0 overflow-y-auto border-l bg-card p-4">
            <SectionEditor section={section} onClose={() => setOpenId(null)} closeLabel="Đóng" closeIcon={X} />
          </aside>
        )}
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {preview}
      <section
        aria-label="Bảng sửa trang web"
        className={cn(
          "flex shrink-0 flex-col rounded-t-2xl border-t bg-card shadow-[0_-8px_24px_rgba(0,0,0,0.12)]",
          sheetOpen ? "max-h-[55dvh]" : "",
        )}
      >
        <button
          type="button"
          aria-expanded={sheetOpen}
          onClick={() => setSheetOpen((value) => !value)}
          className="flex min-h-10 items-center justify-center gap-1 text-xs text-muted-foreground"
        >
          {sheetOpen ? <ChevronDown className="size-4" /> : <ChevronUp className="size-4" />}
          {sheetOpen ? "Thu gọn để xem trang" : section ? `Sửa: ${SECTION_LABELS[section.type]}` : "Mở bảng sửa"}
        </button>
        {sheetOpen && (
          <>
            {!section && <Tabs value={tab} onChange={setTab} />}
            <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
              {section && tab === "content" ? (
                <SectionEditor
                  section={section}
                  onClose={() => setOpenId(null)}
                  closeLabel="Về danh sách phần"
                  closeIcon={ArrowLeft}
                />
              ) : (
                <TabBody tab={tab} openId={focusId} onOpen={open} />
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
