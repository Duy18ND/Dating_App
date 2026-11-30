"use client";

import { Dialog } from "@base-ui/react/dialog";
import { ArrowDown, ArrowUp, Layers, Lock, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { layerLabel } from "@/lib/editor/layers";
import { currentElements, sortByLayer, useEditorStore } from "@/lib/editor/store";
import { cn } from "@/lib/utils";

/** Danh sách phần tử của mặt đang sửa: chọn mà không cần chạm trúng trên canvas (AC-18.9). */
export function LayersDialog() {
  const [open, setOpen] = useState(false);
  const elements = useEditorStore(currentElements);
  const selectedId = useEditorStore((s) => s.selectedId);
  const moveLayer = useEditorStore((s) => s.moveLayer);
  // Lớp trên cùng đứng đầu danh sách.
  const rows = sortByLayer(elements).reverse();

  function pick(id: string) {
    const state = useEditorStore.getState();
    // setTool bỏ chọn nên phải đổi công cụ trước rồi mới chọn.
    if (state.tool !== "select") state.setTool("select");
    useEditorStore.getState().select(id);
    setOpen(false);
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        render={<Button type="button" variant="outline" className="h-11 gap-1.5 bg-card shadow-md" />}
      >
        <Layers /> Các lớp
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/30" />
        <Dialog.Popup className="fixed inset-x-0 bottom-0 z-50 flex max-h-[70dvh] flex-col rounded-t-2xl border-t bg-card pb-[env(safe-area-inset-bottom)] shadow-xl md:inset-x-auto md:top-1/2 md:bottom-auto md:left-1/2 md:w-96 md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-2xl md:border">
          <div className="flex items-center justify-between gap-2 border-b py-1.5 pr-2 pl-4">
            <Dialog.Title className="font-semibold">Các lớp</Dialog.Title>
            <Dialog.Close
              render={<Button type="button" variant="ghost" size="icon" className="size-11" />}
              aria-label="Đóng"
            >
              <X />
            </Dialog.Close>
          </div>
          {rows.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">Mặt này chưa có thành phần nào.</p>
          ) : (
            <ul className="min-h-0 overflow-y-auto p-2">
              {rows.map((element, index) => {
                const label = layerLabel(element);
                return (
                  <li key={element.id} className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-current={element.id === selectedId || undefined}
                      onClick={() => pick(element.id)}
                      className={cn(
                        "flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-md border border-transparent px-2 text-left text-sm hover:bg-accent",
                        element.id === selectedId && "border-primary bg-accent",
                      )}
                    >
                      <span className="truncate">{label}</span>
                      {element.locked && (
                        <>
                          <Lock aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
                          <span className="sr-only">(đã khóa)</span>
                        </>
                      )}
                    </button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-11"
                      aria-label={`Đưa lên một lớp: ${label}`}
                      disabled={index === 0}
                      onClick={() => moveLayer(element.id, "forward")}
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-11"
                      aria-label={`Đưa xuống một lớp: ${label}`}
                      disabled={index === rows.length - 1}
                      onClick={() => moveLayer(element.id, "backward")}
                    >
                      <ArrowDown />
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
