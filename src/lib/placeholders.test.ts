import { describe, expect, it } from "vitest";
import { findPlaceholders } from "@/lib/placeholders";
import { createReadyLetterFromTemplate } from "@/lib/templates";

const found = (id: string) => findPlaceholders(createReadyLetterFromTemplate(id)).map((h) => h.text);

describe("chữ giữ chỗ chưa sửa", () => {
  it("bắt chữ mẫu trên thiệp và trong khối tương tác", () => {
    expect(found("dinner")).toEqual(expect.arrayContaining(["[Tên quán quen]", "— Tên của bạn"]));
    expect(found("wedding")).toEqual(
      expect.arrayContaining(["Tên cô dâu", "Tên chú rể", "(Tên địa điểm)"]),
    );
    expect(found("dinner-coffee")).toEqual(
      expect.arrayContaining(["(điền ngày giờ)", "(điền tên quán)"]),
    );
  });

  it("bỏ qua khối và phần đang tắt; sửa hết thì không còn cảnh báo", () => {
    const doc = createReadyLetterFromTemplate("confession");
    for (const face of ["front", "inside"] as const) {
      for (const el of doc.canvas_data.faces[face].elements) if (el.type === "text") el.text = "Chào cậu";
    }
    doc.web_config.blocks.rsvp = {
      enabled: false,
      eventDate: "",
      locationName: "(Tên địa điểm)",
      mapsUrl: "",
    };
    doc.web_config.sections = [{ id: "a", type: "ending", enabled: false, text: "[ẩn]" }];
    expect(findPlaceholders(doc)).toEqual([]);
  });

  it("nhận chữ gõ dạng tách dấu và báo mỗi chỗ một lần", () => {
    const doc = createReadyLetterFromTemplate("confession");
    doc.web_config.sections = [
      { id: "a", type: "hero", enabled: true, lead: "[quán] và [quán]".normalize("NFD") },
    ];
    expect(findPlaceholders(doc).filter((h) => h.area === "Trang web")).toEqual([
      { area: "Trang web", text: "[quán]" },
    ]);
  });
});
