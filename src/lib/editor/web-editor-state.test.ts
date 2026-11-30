import { describe, expect, it } from "vitest";
import type { WebSection } from "@/types/letter";
import { neighborSectionId, sectionProblems } from "./web-editor-state";

const sections = [
  { id: "h", type: "hero", enabled: true },
  { id: "i", type: "interact", enabled: true },
  { id: "e", type: "ending", enabled: true },
] as WebSection[];

describe("neighborSectionId", () => {
  it("đi tới phần kề, dừng ở hai đầu", () => {
    expect(neighborSectionId(sections, "i", -1)).toBe("h");
    expect(neighborSectionId(sections, "i", 1)).toBe("e");
    expect(neighborSectionId(sections, "h", -1)).toBeNull();
    expect(neighborSectionId(sections, "e", 1)).toBeNull();
    expect(neighborSectionId(sections, "khong-co", 1)).toBeNull();
  });
});

describe("sectionProblems", () => {
  it("gắn lỗi với đúng phần, lỗi khối tương tác về phần Tương tác", () => {
    expect(
      sectionProblems(
        [
          { path: ["sections", 2, "text"], message: "Câu kết quá dài" },
          { path: ["blocks", "poll"], message: "Thiếu lựa chọn" },
          { path: ["recipientName"], message: "Tên quá dài" },
        ],
        sections,
      ),
    ).toEqual([
      { message: "Câu kết quá dài", sectionId: "e" },
      { message: "Thiếu lựa chọn", sectionId: "i" },
      { message: "Tên quá dài", sectionId: undefined },
    ]);
  });

  it("bỏ dòng trùng trong cùng một phần", () => {
    const issue = { path: ["sections", 0, "x"], message: "Lỗi" };
    expect(sectionProblems([issue, issue], sections)).toHaveLength(1);
  });
});
