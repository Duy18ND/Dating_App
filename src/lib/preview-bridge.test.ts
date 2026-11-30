import { describe, expect, it } from "vitest";
import { isBridgeMessage, selectedSectionId } from "./preview-bridge";

describe("tin nhắn giữa trình soạn và khung xem trước", () => {
  const frame = {};
  const expected = { origin: "https://a.test", source: frame, tag: "pls-editor" as const };
  const good = { origin: "https://a.test", source: frame, data: { source: "pls-editor" } };

  it("nhận tin đúng origin, đúng cửa sổ, đúng nhãn", () => {
    expect(isBridgeMessage(good, expected)).toBe(true);
  });

  it("từ chối origin lạ, cửa sổ khác, nhãn khác và khi không có cửa sổ cha", () => {
    expect(isBridgeMessage({ ...good, origin: "https://evil.test" }, expected)).toBe(false);
    expect(isBridgeMessage({ ...good, source: {} }, expected)).toBe(false);
    expect(isBridgeMessage({ ...good, data: null }, expected)).toBe(false);
    expect(isBridgeMessage({ ...good, source: null }, { ...expected, source: null })).toBe(false);
  });
});

describe("tin chọn phần từ khung xem trước", () => {
  const ids = ["hero-1", "end-1"];

  it("nhận id phần có trong danh sách", () => {
    expect(selectedSectionId({ source: "pls-preview", type: "select", sectionId: "end-1" }, ids)).toBe(
      "end-1",
    );
  });

  it("bỏ id lạ, sai kiểu dữ liệu và tin không phải select", () => {
    expect(selectedSectionId({ type: "select", sectionId: "khong-co" }, ids)).toBeNull();
    expect(selectedSectionId({ type: "select", sectionId: 1 }, ids)).toBeNull();
    expect(selectedSectionId({ type: "ready" }, ids)).toBeNull();
    expect(selectedSectionId(null, ids)).toBeNull();
  });
});
