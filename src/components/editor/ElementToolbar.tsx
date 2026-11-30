"use client";

import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  ArrowDown,
  ArrowDownToLine,
  ArrowUp,
  ArrowUpToLine,
  Copy,
  Lock,
  Move,
  Pencil,
  SlidersHorizontal,
  Trash2,
  Unlock,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { currentElements, currentHeight, useEditorStore } from "@/lib/editor/store";
import { PRINT_CONFIG } from "@/lib/print-config";
import { centerOnCanvas } from "./centerElement";
import { NudgePad } from "./NudgePad";
import { cn } from "@/lib/utils";

function Action({
  label,
  onClick,
  children,
  disabled,
  destructive,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
  destructive?: boolean;
}) {
  return (
    <Button
      type="button"
      size="icon"
      variant={destructive ? "destructive" : "ghost"}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="size-10 shrink-0 md:size-8"
    >
      {children}
    </Button>
  );
}

/** Thao tác trên phần tử đang chọn: thứ tự lớp, khóa, nhân bản, xóa. */
export function ElementToolbar({
  onOpenProperties,
  className,
}: {
  /** Chỉ có trên điện thoại: mở bảng thuộc tính của phần tử. */
  onOpenProperties?: () => void;
  className?: string;
}) {
  const element = useEditorStore((s) => currentElements(s).find((el) => el.id === s.selectedId));
  const { moveLayer, updateElement, duplicateElement, removeElement } = useEditorStore.getState();
  const [nudging, setNudging] = useState(false);
  if (!element) return null;
  const id = element.id;
  const locked = !!element.locked;
  const center = (axis: "x" | "y") => {
    const patch = centerOnCanvas(id, axis, {
      width: PRINT_CONFIG.CANVAS.width,
      height: currentHeight(useEditorStore.getState()),
    });
    if (patch) updateElement(id, patch);
  };

  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      {nudging && <NudgePad id={id} disabled={locked} />}
      <div
        role="toolbar"
        aria-label="Thao tác với thành phần đang chọn"
        className="flex items-center gap-1 overflow-x-auto"
      >
        {onOpenProperties && element.type === "text" && (
          <Button
            type="button"
            className="h-10 shrink-0"
            onClick={() => flushSync(() => useEditorStore.getState().setEditingText(id))}
          >
            <Pencil /> Sửa chữ
          </Button>
        )}
        {onOpenProperties && (
          <Action label="Chỉnh thuộc tính" onClick={onOpenProperties}>
            <SlidersHorizontal />
          </Action>
        )}
        <Button
          type="button"
          size="icon"
          variant={nudging ? "secondary" : "ghost"}
          aria-label="Dịch chuyển bằng nút"
          title="Dịch chuyển bằng nút"
          aria-expanded={nudging}
          onClick={() => setNudging((value) => !value)}
          className="size-11 shrink-0 md:size-8"
        >
          <Move />
        </Button>
        <Action label="Căn giữa ngang" disabled={locked} onClick={() => center("x")}>
          <AlignCenterVertical />
        </Action>
        <Action label="Căn giữa dọc" disabled={locked} onClick={() => center("y")}>
          <AlignCenterHorizontal />
        </Action>
        <Action label="Đưa lên trên cùng" onClick={() => moveLayer(id, "front")}>
          <ArrowUpToLine />
        </Action>
        <Action label="Lên một lớp" onClick={() => moveLayer(id, "forward")}>
          <ArrowUp />
        </Action>
        <Action label="Xuống một lớp" onClick={() => moveLayer(id, "backward")}>
          <ArrowDown />
        </Action>
        <Action label="Xuống dưới cùng" onClick={() => moveLayer(id, "back")}>
          <ArrowDownToLine />
        </Action>
        <Action
          label={locked ? "Mở khóa vị trí" : "Khóa vị trí"}
          onClick={() => updateElement(id, { locked: !locked })}
        >
          {locked ? <Lock /> : <Unlock />}
        </Action>
        <Action
          label="Nhân bản"
          // Mỗi thư chỉ cần một mã QR.
          disabled={element.type === "qr_code"}
          onClick={() => duplicateElement(id)}
        >
          <Copy />
        </Action>
        <Action label="Xóa" destructive disabled={locked} onClick={() => removeElement(id)}>
          <Trash2 />
        </Action>
      </div>
    </div>
  );
}
