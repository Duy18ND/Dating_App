import { letterPayloadSchema } from "@/lib/validation";
import type { LetterPayload } from "@/types/letter";

const PREFIX = "thunho:draft:v1";
const VERSION = 1;
/** Tự bỏ bản nháp cục bộ sau 14 ngày để tránh tồn rác trong trình duyệt. */
export const DRAFT_TTL_MS = 14 * 24 * 60 * 60 * 1000;

export type DraftScope =
  | { kind: "new"; template: string }
  | { kind: "edit"; id: string };

export interface StoredDraft {
  doc: LetterPayload;
  savedAt: number;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

interface Envelope {
  v: number;
  savedAt: number;
  doc: unknown;
}

function defaultStorage(): StorageLike | undefined {
  try {
    return typeof window !== "undefined" ? window.localStorage : undefined;
  } catch {
    return undefined;
  }
}

export function draftStorageKey(scope: DraftScope): string {
  return scope.kind === "edit"
    ? `${PREFIX}:edit:${scope.id}`
    : `${PREFIX}:new:${scope.template}`;
}

/** Đường dẫn quay lại đúng trình soạn kèm cờ tự khôi phục bản nháp sau khi đăng nhập. */
export function editorReturnPath(scope: DraftScope): string {
  return scope.kind === "edit"
    ? `/editor?id=${encodeURIComponent(scope.id)}&tiep-tuc=1`
    : `/editor?template=${encodeURIComponent(scope.template)}&tiep-tuc=1`;
}

/** Lưu bản nháp cục bộ. Trả mốc thời gian đã lưu, hoặc null nếu trình duyệt chặn / đầy bộ nhớ. */
export function saveLocalDraft(
  scope: DraftScope,
  doc: LetterPayload,
  options?: { storage?: StorageLike; now?: number },
): number | null {
  const storage = options?.storage ?? defaultStorage();
  if (!storage) return null;
  const savedAt = options?.now ?? Date.now();
  try {
    const payload: Envelope = { v: VERSION, savedAt, doc };
    storage.setItem(draftStorageKey(scope), JSON.stringify(payload));
    return savedAt;
  } catch {
    // Bỏ qua khi ẩn danh, chặn storage hoặc đầy quota.
    return null;
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Bản nháp được phép còn dở: khối tương tác đang bật nhưng chưa điền đủ, link bản đồ đang gõ.
 * Trả bản chỉ dùng để kiểm tra, đã nới đúng các luật "phải điền đủ" đó (vẫn kiểm khi xuất bản).
 * Kiểu dữ liệu, giới hạn độ dài và mọi luật khác giữ nguyên.
 */
function relaxUnfinishedBlocks(doc: unknown): unknown {
  if (!isRecord(doc) || !isRecord(doc.web_config) || !isRecord(doc.web_config.blocks)) return doc;
  const blocks = Object.fromEntries(
    Object.entries(doc.web_config.blocks).map(([name, block]) => {
      if (!isRecord(block) || typeof block.enabled !== "boolean") return [name, block];
      const typingMapsUrl =
        name === "rsvp" && typeof block.mapsUrl === "string" && block.mapsUrl.length <= 500;
      return [name, { ...block, enabled: false, ...(typingMapsUrl && { mapsUrl: "" }) }];
    }),
  );
  return { ...doc, web_config: { ...doc.web_config, blocks } };
}

/** Đọc và kiểm tra tính hợp lệ bản nháp cục bộ. Bản hỏng hoặc quá hạn sẽ tự được dọn. */
export function loadLocalDraft(
  scope: DraftScope,
  options?: { storage?: StorageLike; now?: number },
): StoredDraft | null {
  const storage = options?.storage ?? defaultStorage();
  if (!storage) return null;
  const key = draftStorageKey(scope);
  let raw: string | null;
  try {
    raw = storage.getItem(key);
  } catch {
    return null;
  }
  if (!raw) return null;

  const removeInvalid = () => {
    try {
      storage.removeItem(key);
    } catch {
      // ignore
    }
    return null;
  };

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return removeInvalid();
  }

  if (!parsed || typeof parsed !== "object") return removeInvalid();
  const { v, savedAt, doc } = parsed as Partial<Envelope>;
  const now = options?.now ?? Date.now();
  if (
    v !== VERSION ||
    typeof savedAt !== "number" ||
    !Number.isFinite(savedAt) ||
    now - savedAt > DRAFT_TTL_MS ||
    savedAt > now + 60_000
  ) {
    return removeInvalid();
  }

  if (!letterPayloadSchema.safeParse(relaxUnfinishedBlocks(doc)).success) return removeInvalid();

  // Trả nguyên bản đã lưu, không phải bản đã nới để kiểm tra.
  return { doc: doc as LetterPayload, savedAt };
}

export function clearLocalDraft(scope: DraftScope, storage?: StorageLike): void {
  const target = storage ?? defaultStorage();
  if (!target) return;
  try {
    target.removeItem(draftStorageKey(scope));
  } catch {
    // ignore
  }
}

const pad2 = (n: number) => String(n).padStart(2, "0");

/** Định dạng thời gian lưu nháp gọn gàng bằng tiếng Việt. */
export function formatDraftTime(savedAt: number, now = Date.now()): string {
  if (now - savedAt < 60_000) return "vừa xong";
  const d = new Date(savedAt);
  const current = new Date(now);
  const time = `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  const sameDay =
    d.getFullYear() === current.getFullYear() &&
    d.getMonth() === current.getMonth() &&
    d.getDate() === current.getDate();
  if (sameDay) return `lúc ${time}`;
  return `ngày ${pad2(d.getDate())}/${pad2(d.getMonth() + 1)} lúc ${time}`;
}
