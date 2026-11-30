import type { WebSection } from "@/types/letter";

/** Phần đứng trước (-1) hoặc sau (+1) phần đang sửa; null khi đã ở đầu/cuối. */
export function neighborSectionId(
  sections: readonly WebSection[],
  id: string,
  step: -1 | 1,
): string | null {
  const index = sections.findIndex((s) => s.id === id);
  return index < 0 ? null : (sections[index + step]?.id ?? null);
}

export interface SectionProblem {
  message: string;
  /** Có khi lỗi thuộc về một phần cụ thể, để bấm nhảy tới (AC-19.7). */
  sectionId?: string;
}

/** Gắn mỗi lỗi kiểm tra web_config với phần gây ra nó; bỏ các dòng trùng nhau. */
export function sectionProblems(
  issues: readonly { path: PropertyKey[]; message: string }[],
  sections: readonly WebSection[],
): SectionProblem[] {
  const seen = new Map<string, SectionProblem>();
  for (const { path, message } of issues) {
    let sectionId: string | undefined;
    if (path[0] === "sections" && typeof path[1] === "number") {
      sectionId = sections[path[1]]?.id;
    } else if (path[0] === "blocks") {
      // Các khối tương tác được sửa trong phần "Câu hỏi & Tương tác".
      sectionId = sections.find((s) => s.type === "interact")?.id;
    }
    seen.set(`${sectionId ?? ""}|${message}`, { message, sectionId });
  }
  return [...seen.values()];
}
