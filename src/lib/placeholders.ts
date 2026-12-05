import { FACE_IDS, type FaceId, type LetterPayload } from "@/types/letter";

/** Chữ giữ chỗ trong dữ liệu mẫu: "[Tên quán quen]", "(điền ngày giờ)", "Tên cô dâu"... */
const PATTERNS = [
  /\[[^[\]\n]+\]/g,
  /\((?:điền[^()\n]*|Tên địa điểm)\)/gi,
  /Tên (?:cô dâu|chú rể)/g,
  /—\s*Tên của bạn/g,
];

export interface PlaceholderHit {
  /** Nơi người dùng cần mở để sửa. */
  area: string;
  text: string;
}

const FACE_LABELS: Record<FaceId, string> = { front: "Mặt trước thiệp", inside: "Mặt sau thiệp" };
const SKIPPED_KEYS = new Set(["id", "type", "src", "iconId"]);

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, item]) => (SKIPPED_KEYS.has(key) ? [] : strings(item)));
}

/**
 * Chữ mẫu chưa sửa mà người nhận sẽ thấy: trên hai mặt thiệp, phong bì, khối tương tác đang bật
 * và phần trang web đang bật. Mỗi cặp (nơi, chữ) chỉ báo một lần.
 */
export function findPlaceholders(doc: LetterPayload): PlaceholderHit[] {
  const { faces, envelope } = doc.canvas_data;
  const sources: [string, string[]][] = [
    ...FACE_IDS.map((face): [string, string[]] => [
      FACE_LABELS[face],
      faces[face].elements.flatMap((el) => (el.type === "text" && el.text ? [el.text] : [])),
    ]),
    ["Phong bì", [envelope.monogram, envelope.line, envelope.frontText ?? ""]],
    [
      "Câu hỏi & Tương tác",
      Object.values(doc.web_config.blocks).flatMap((b) => (b?.enabled ? strings(b) : [])),
    ],
    ["Trang web", (doc.web_config.sections ?? []).flatMap((s) => (s.enabled ? strings(s) : []))],
  ];
  const hits = new Map<string, PlaceholderHit>();
  for (const [area, texts] of sources) {
    for (const value of texts) {
      // Chuẩn NFC để bộ gõ tách dấu vẫn khớp.
      const normalized = value.normalize("NFC");
      for (const pattern of PATTERNS) {
        for (const [match] of normalized.matchAll(pattern)) {
          hits.set(`${area}|${match}`, { area, text: match });
        }
      }
    }
  }
  return [...hits.values()];
}
