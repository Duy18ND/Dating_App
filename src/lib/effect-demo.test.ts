import { describe, expect, it } from "vitest";
import type { WebSection } from "@/types/letter";
import { demoBlocker, nextDemo } from "./effect-demo";

describe("xem thử hiệu ứng", () => {
  it("mỗi lần bấm tăng nonce; chỉ pháo mừng không dựng lại trang", () => {
    const first = nextDemo(undefined, "particle");
    expect(first).toEqual({ target: "particle", nonce: 1, mount: 1 });
    const party = nextDemo(first, "celebrate");
    expect(party).toEqual({ target: "celebrate", nonce: 2, mount: 1 });
    expect(nextDemo(party, "open").mount).toBe(2);
  });

  it("hiệu ứng cần phần tương ứng đang bật và có nội dung", () => {
    const counter = (enabled: boolean, date: string) =>
      [{ id: "c", type: "counter", enabled, date, label: "", mode: "since" }] as WebSection[];
    expect(demoBlocker("counter", counter(true, "2026-01-01"))).toBeNull();
    expect(demoBlocker("counter", counter(false, "2026-01-01"))).toContain("Con số");
    expect(demoBlocker("counter", counter(true, ""))).not.toBeNull();
    expect(demoBlocker("photo", [])).not.toBeNull();
  });

  it("hiệu ứng chữ cần câu dẫn ở phần Mở đầu; hạt, mở thư, băng rôn luôn xem được", () => {
    const hero = (lead: string) => [{ id: "h", type: "hero", enabled: true, lead }] as WebSection[];
    expect(demoBlocker("textReveal", hero(""))).not.toBeNull();
    expect(demoBlocker("textReveal", hero("Chào cậu"))).toBeNull();
    for (const target of ["open", "particle", "garland", "celebrate"] as const) {
      expect(demoBlocker(target, undefined)).toBeNull();
    }
  });
});
