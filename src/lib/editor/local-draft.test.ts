import { describe, expect, it } from "vitest";
import { safeNext } from "@/lib/safe-redirect";
import { createFromTemplate } from "@/lib/templates";
import {
  clearLocalDraft,
  DRAFT_TTL_MS,
  draftStorageKey,
  editorReturnPath,
  formatDraftTime,
  loadLocalDraft,
  saveLocalDraft,
  type DraftScope,
  type StorageLike,
} from "./local-draft";

function memoryStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => {
      data.set(k, v);
    },
    removeItem: (k) => {
      data.delete(k);
    },
  };
}

describe("local-draft (auto-save bản nháp cục bộ)", () => {
  const newScope: DraftScope = { kind: "new", template: "confession" };
  const editScope: DraftScope = { kind: "edit", id: "abc-123" };

  it("tạo khóa tách biệt cho bản tạo mới theo mẫu và bản đang sửa theo id", () => {
    expect(draftStorageKey(newScope)).toBe("thunho:draft:v1:new:confession");
    expect(draftStorageKey(editScope)).toBe("thunho:draft:v1:edit:abc-123");
    expect(draftStorageKey({ kind: "new", template: "wedding-sage" })).not.toBe(
      draftStorageKey(newScope),
    );
  });

  it("lưu và khôi phục nguyên vẹn tài liệu hợp lệ", () => {
    const storage = memoryStorage();
    const doc = { ...createFromTemplate("confession"), title: "Bản nháp bí mật" };
    const now = 1_750_000_000_000;

    const savedAt = saveLocalDraft(newScope, doc, { storage, now });
    expect(savedAt).toBe(now);

    const restored = loadLocalDraft(newScope, { storage, now: now + 5_000 });
    expect(restored).not.toBeNull();
    expect(restored?.savedAt).toBe(now);
    expect(restored?.doc.title).toBe("Bản nháp bí mật");
  });

  it("tự xóa và trả null khi bản nháp quá hạn TTL", () => {
    const storage = memoryStorage();
    const doc = createFromTemplate("confession");
    const t0 = 1_750_000_000_000;
    saveLocalDraft(newScope, doc, { storage, now: t0 });

    const restored = loadLocalDraft(newScope, { storage, now: t0 + DRAFT_TTL_MS + 1 });
    expect(restored).toBeNull();
    expect(storage.data.has(draftStorageKey(newScope))).toBe(false);
  });

  it("tự xóa và trả null khi JSON hỏng hoặc sai schema", () => {
    const storage = memoryStorage();
    const key = draftStorageKey(newScope);

    storage.setItem(key, "{not valid json");
    expect(loadLocalDraft(newScope, { storage })).toBeNull();
    expect(storage.data.has(key)).toBe(false);

    storage.setItem(key, JSON.stringify({ v: 1, savedAt: Date.now(), doc: { bad: true } }));
    expect(loadLocalDraft(newScope, { storage })).toBeNull();
    expect(storage.data.has(key)).toBe(false);
  });

  it("giữ bản nháp đang điền dở khối tương tác, trả đúng nội dung đã lưu", () => {
    const storage = memoryStorage();
    const doc = createFromTemplate("wedding");
    doc.web_config.blocks = {
      acceptButton: { enabled: true, question: "", yesText: "", noText: "", dodgeNo: false },
      rsvp: { enabled: true, eventDate: "", locationName: "", mapsUrl: "https:/" },
      poll: { enabled: true, question: "", options: ["", ""] },
      reply: { enabled: true, prompt: "" },
    };
    saveLocalDraft(newScope, doc, { storage });
    expect(loadLocalDraft(newScope, { storage })?.doc).toEqual(doc);
  });

  it("chỉ nới luật điền đủ: khối sai kiểu hoặc quá dài vẫn bị bỏ", () => {
    const storage = memoryStorage();
    const key = draftStorageKey(newScope);
    const base = createFromTemplate("wedding");
    const broken = [
      { rsvp: { enabled: "yes", eventDate: "", locationName: "", mapsUrl: "" } },
      { rsvp: { enabled: true, eventDate: "", locationName: "", mapsUrl: "x".repeat(501) } },
      { reply: { enabled: true, prompt: "x".repeat(201) } },
      { la: { enabled: true } },
    ];
    for (const blocks of broken) {
      const doc = { ...base, web_config: { ...base.web_config, blocks } };
      storage.setItem(key, JSON.stringify({ v: 1, savedAt: Date.now(), doc }));
      expect(loadLocalDraft(newScope, { storage }), Object.keys(blocks)[0]).toBeNull();
    }
  });

  it("không văng lỗi khi storage ném ngoại lệ (chế độ ẩn danh / đầy bộ nhớ)", () => {
    const broken: StorageLike = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
      removeItem: () => {
        throw new Error("SecurityError");
      },
    };
    const doc = createFromTemplate("confession");
    expect(saveLocalDraft(newScope, doc, { storage: broken })).toBeNull();
    expect(loadLocalDraft(newScope, { storage: broken })).toBeNull();
    expect(() => clearLocalDraft(newScope, broken)).not.toThrow();
  });

  it("xóa sạch bản nháp khi gọi clearLocalDraft", () => {
    const storage = memoryStorage();
    saveLocalDraft(editScope, createFromTemplate("wedding"), { storage });
    expect(storage.data.has(draftStorageKey(editScope))).toBe(true);
    clearLocalDraft(editScope, storage);
    expect(storage.data.has(draftStorageKey(editScope))).toBe(false);
  });

  it("tạo đường dẫn quay lại trình soạn kèm cờ tiep-tuc=1 và qua kiểm tra safeNext", () => {
    const newPath = editorReturnPath(newScope);
    const editPath = editorReturnPath(editScope);
    expect(newPath).toBe("/editor?template=confession&tiep-tuc=1");
    expect(editPath).toBe("/editor?id=abc-123&tiep-tuc=1");
    expect(safeNext(newPath)).toBe(newPath);
    expect(safeNext(editPath)).toBe(editPath);
  });

  it("định dạng thời gian lưu nháp dễ đọc bằng tiếng Việt", () => {
    const base = new Date(2026, 11, 1, 15, 30, 0).getTime();
    expect(formatDraftTime(base - 20_000, base)).toBe("vừa xong");
    expect(formatDraftTime(new Date(2026, 11, 1, 14, 5, 0).getTime(), base)).toBe("lúc 14:05");
    expect(formatDraftTime(new Date(2026, 10, 29, 9, 8, 0).getTime(), base)).toBe(
      "ngày 29/11 lúc 09:08",
    );
  });
});
