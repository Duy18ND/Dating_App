"use client";

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { currentElements, useEditorStore } from "@/lib/editor/store";

/** Bước dịch theo đơn vị thiết kế (1760 x 1240): nhỏ ~0,5 mm, lớn ~2,5 mm. */
const STEPS = { small: 8, large: 40 } as const;
const ARROWS = [
  ["Dịch sang trái", ArrowLeft, -1, 0],
  ["Dịch lên", ArrowUp, 0, -1],
  ["Dịch xuống", ArrowDown, 0, 1],
  ["Dịch sang phải", ArrowRight, 1, 0],
] as const;

/** Nút dịch chuyển phần tử đang chọn (AC-18.7). Bấm liên tiếp gộp thành một bước Undo. */
export function NudgePad({ id, disabled }: { id: string; disabled: boolean }) {
  const [step, setStep] = useState<keyof typeof STEPS>("small");

  function nudge(dx: number, dy: number) {
    const state = useEditorStore.getState();
    const element = currentElements(state).find((el) => el.id === id);
    if (!element || element.locked) return;
    state.updateElement(
      id,
      { x: element.x + dx * STEPS[step], y: element.y + dy * STEPS[step] },
      `nudge:${id}`,
    );
  }

  return (
    <div role="group" aria-label="Dịch chuyển" className="flex items-center justify-center gap-1">
      {ARROWS.map(([label, Icon, dx, dy]) => (
        <Button
          key={label}
          type="button"
          variant="outline"
          size="icon"
          className="size-11"
          aria-label={label}
          title={label}
          disabled={disabled}
          onClick={() => nudge(dx, dy)}
        >
          <Icon />
        </Button>
      ))}
      <Button
        type="button"
        variant="ghost"
        className="h-11"
        aria-pressed={step === "large"}
        disabled={disabled}
        onClick={() => setStep((value) => (value === "small" ? "large" : "small"))}
      >
        Bước {step === "small" ? "nhỏ" : "lớn"}
      </Button>
    </div>
  );
}
