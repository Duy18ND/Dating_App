import { blankLetter } from "@/lib/editor/defaults";
import {
  icon,
  linedArea,
  qr,
  signatureBlock,
  sticker,
  text,
  type Draft,
  type FaceDraft,
} from "@/lib/template-parts";
import { refreshSampleDates } from "@/lib/sample-dates";
import { TEMPLATE_VARIANTS } from "@/lib/template-variants";
import { defaultWebSections, readyWebSections } from "@/lib/web-defaults";
import { defaultWebStyle } from "@/lib/web-styles";
import type {
  CanvasElement,
  EnvelopeDecor,
  FaceId,
  LetterPayload,
  TemplateType,
  WebConfig,
  WebSection,
  WebStyleConfig,
} from "@/types/letter";
import { TEMPLATE_TYPES } from "@/types/letter";

// 4 mẫu mặc định: nội dung và tọa độ do Gemini soạn (docs/gemini-output/T-28-mini-templates.md).
// Các mẫu thêm sau nằm ở template-variants.ts.
/**
 * Một mẫu trong thư viện (FR-21). `type` là dịp, một trong 4 giá trị của DB; một dịp có nhiều mẫu.
 * Mẫu không được chứa ảnh tải lên: chỉ chữ, icon, sticker có sẵn, nền giấy và màu.
 */
export interface Template {
  /** Định danh trong thư viện, dùng cho `?template=` và `/xem-thu/[mau]`. Mẫu mặc định: id = dịp. */
  id: string;
  type: TemplateType;
  /** Mẫu mặc định của dịp: đúng một mẫu cho mỗi dịp. */
  isDefault?: boolean;
  tags: string[];
  name: string;
  description: string;
  title: string;
  front: FaceDraft;
  inside: FaceDraft;
  envelope: Partial<EnvelopeDecor>;
  envelopeColor: string;
  waxSealColor: string;
  web: Partial<WebConfig>;
  /** Phong cách trang web riêng; mặc định theo dịp. */
  style?: WebStyleConfig;
  /** Danh sách phần web riêng; mặc định theo dịp. */
  sections?: WebSection[];
}

/** Toàn bộ thư viện mẫu. Thêm mẫu mới cho một dịp bằng cách thêm mục vào đây (T-70). */
export const TEMPLATE_LIBRARY: Template[] = [
  {
    id: "confession",
    type: "confession",
    isDefault: true,
    tags: ["tỏ tình", "kỷ niệm", "cổ điển"],
    name: "Tỏ tình / Kỷ niệm",
    description: "Bìa tim nhỏ gọn, trang lời mời có mã QR mở nhạc và lời tỏ tình.",
    title: "Gửi cậu một điều nhỏ",
    front: {
      background: { type: "preset", value: "cream", overlayOpacity: 0 },
      elements: [
        icon("sparkle", 660, 176, 80, "#C8A882"),
        icon("heart", 800, 146, 160, "#8E2424"),
        icon("sparkle", 1020, 176, 80, "#C8A882"),
        text(380, "Gửi cậu\nmột điều nhỏ", 160, "Charm", "#8E2424", { x: 180, width: 1400 }),
        text(
          876,
          "Chỉ dành riêng cho người đang cầm tấm thiệp này",
          54,
          "Cormorant Garamond",
          "#5C524B",
          {
            x: 180,
            width: 1400,
          },
        ),
        icon("heart-line", 840, 996, 80, "#C8A882"),
      ],
    },
    inside: {
      background: { type: "preset", value: "cream", overlayOpacity: 0 },
      elements: [
        text(124, "Gửi cậu,", 76, "Charm", "#8E2424", { x: 120, width: 1160, align: "left" }),
        text(
          244,
          "Có một bản nhạc và vài điều nhỏ\nmình muốn gửi riêng cho cậu.",
          52,
          "Cormorant Garamond",
          "#5C524B",
          { x: 120, width: 1160, align: "left" },
        ),
        qr(1360, 120, 280, "#8E2424", "heart"),
        linedArea(120, 452, 1520, 480, "#7A7067"),
        ...signatureBlock("#8E2424", "#7A7067"),
      ],
    },
    envelope: {
      monogram: "u ♡",
      line: "Mở nhẹ thôi nha, có điều nhỏ muốn nói.",
    },
    envelopeColor: "#DFC7A9",
    waxSealColor: "#8E2424",
    web: {
      audio: { enabled: false, trackId: "romantic-1", startTime: 0, volume: 0.4 },
      blocks: {
        acceptButton: {
          enabled: true,
          question: "Mình chính thức hẹn hò nha?",
          yesText: "Đồng ý luôn",
          noText: "Cho suy nghĩ thêm xíu",
          dodgeNo: true,
        },
        reply: {
          enabled: true,
          prompt: "Cậu đọc xong rồi nhắn lại mình vài dòng nhé 💌",
          placeholder: "Viết vài dòng trả lời hoặc cảm nhận của cậu...",
          quickReactions: ["Đã nhận thư ❤️", "Cảm động quá 🥺", "Đồng ý liền 🎉", "Hẹn gặp nhé ☕"],
        },
      },
    },
  },
  {
    id: "wedding",
    type: "wedding",
    isDefault: true,
    tags: ["cưới", "đính hôn", "trang trọng"],
    name: "Mời cưới / Đính hôn",
    description: "Thiệp cưới mini tông kem – đỏ rượu vang, bìa tên đôi uyên ương, lời mời kèm mã QR.",
    title: "Thiệp mời thành hôn",
    front: {
      background: { type: "color", value: "#FBF6EE", overlayOpacity: 0 },
      elements: [
        icon("rings", 805, 130, 150, "#6E1F2A"),
        text(320, "TRÂN TRỌNG KÍNH MỜI", 56, "Cormorant Garamond", "#6E1F2A", {
          x: 180,
          width: 1400,
        }),
        icon("branch", 110, 520, 180, "#A8894F"),
        text(440, "Tên cô dâu\n&\nTên chú rể", 136, "Playfair Display", "#6E1F2A", {
          x: 330,
          width: 1100,
        }),
        icon("leaf", 1470, 530, 170, "#A8894F"),
        icon("wreath", 830, 1020, 100, "#A8894F"),
      ],
    },
    inside: {
      background: { type: "color", value: "#FBF6EE", overlayOpacity: 0 },
      elements: [
        text(124, "Tiệc thành hôn", 76, "Playfair Display", "#6E1F2A", {
          x: 120,
          width: 1160,
          align: "left",
        }),
        text(
          244,
          "17:30 · Chủ nhật, 10.01.2027\nTrung tâm Tiệc cưới (Tên địa điểm)",
          50,
          "Cormorant Garamond",
          "#2B2623",
          { x: 120, width: 1160, align: "left" },
        ),
        qr(1360, 120, 280, "#6E1F2A", "rings"),
        linedArea(120, 452, 1520, 480, "#8B7D72"),
        ...signatureBlock("#6E1F2A", "#7A7067"),
      ],
    },
    envelope: {
      monogram: "A & B",
      line: "Trân trọng kính mời đến chung vui cùng chúng mình.",
    },
    envelopeColor: "#F4E9DA",
    waxSealColor: "#6E1F2A",
    web: {
      audio: { enabled: false, trackId: "wedding-1", startTime: 0, volume: 0.4 },
      blocks: {
        rsvp: {
          enabled: true,
          eventDate: "2027-01-10T17:30",
          locationName: "Trung tâm Tiệc cưới (Tên địa điểm)",
          mapsUrl: "",
        },
        reply: {
          enabled: true,
          prompt: "Gửi lời chúc phúc đến cô dâu & chú rể 💐",
          placeholder: "Nhắn vài lời chúc thật đẹp nhé...",
          quickReactions: ["Chúc trăm năm hạnh phúc 💍", "Nhất định sẽ tới 🥂", "Đã nhận thiệp 💌"],
        },
      },
    },
  },
  {
    id: "dinner",
    type: "dinner",
    isDefault: true,
    tags: ["hẹn hò", "mời ăn", "vui nhộn", "meme"],
    name: "Mời ăn / Hẹn hò",
    description: "Vé mời đi ăn mini kèm 1 sticker meme, trang lời mời hẹn lịch và mã QR bình chọn món.",
    title: "Vé mời đi ăn",
    front: {
      background: { type: "preset", value: "kraft", overlayOpacity: 0 },
      elements: [
        text(140, "★ VÉ HẸN VIP · ĐÃ THANH TOÁN TẤM LÒNG ★", 48, "Be Vietnam Pro", "#8E2424", {
          x: 120,
          width: 1520,
        }),
        text(320, "VÉ MỜI\nĐI ĂN", 160, "Mali", "#2B2623", { x: 120, width: 960 }),
        text(
          810,
          "Có giá trị cho 01 buổi no nê\nvà nói xấu cả thế giới",
          52,
          "Be Vietnam Pro",
          "#4E433C",
          {
            x: 120,
            width: 960,
          },
        ),
        icon("toast", 530, 996, 120, "#8E2424"),
        sticker("di-an-hong", 1180, 400, 380, 6),
        icon("star", 1220, 840, 80, "#C9A227"),
        icon("star", 1440, 840, 80, "#C9A227"),
      ],
    },
    inside: {
      background: { type: "preset", value: "cream", overlayOpacity: 0 },
      elements: [
        text(124, "Chốt lịch nha!", 76, "Mali", "#8E2424", {
          x: 120,
          width: 1160,
          align: "left",
        }),
        text(
          244,
          "Thời gian: 19:00 · Thứ Bảy\nĐịa điểm: [Tên quán quen]",
          50,
          "Mali",
          "#2B2623",
          { x: 120, width: 1160, align: "left" },
        ),
        qr(1360, 120, 280, "#2B2623", "toast"),
        linedArea(120, 452, 1520, 480, "#7A7067"),
        ...signatureBlock("#8E2424", "#7A7067"),
      ],
    },
    envelope: {
      monogram: "VIP ✦",
      line: "Vé chính chủ — không đổi trả, không bùng kèo!",
    },
    envelopeColor: "#C9A97E",
    waxSealColor: "#8E2424",
    web: {
      audio: { enabled: false, trackId: "fun-1", startTime: 0, volume: 0.4 },
      blocks: {
        poll: {
          enabled: true,
          question: "Tối nay tụi mình ăn gì cho đã?",
          options: ["Lẩu cay", "Thịt nướng", "Bún đậu mắm tôm"],
        },
        acceptButton: {
          enabled: true,
          question: "Chốt lịch hẹn này luôn nha?",
          yesText: "Chốt đơn liền",
          noText: "Hôm khác đi mà",
          dodgeNo: true,
        },
        reply: {
          enabled: true,
          prompt: "Chốt giờ hẹn hoặc nhắn thêm món muốn ăn 🍜",
          placeholder: "VD: 19h qua đón mình nha, thèm lẩu quá...",
          quickReactions: ["Đã nhận vé VIP 🎫", "Chốt kèo đi ăn 🔥", "Bao no luôn 😋"],
        },
      },
    },
  },
  {
    id: "holiday",
    type: "holiday",
    isDefault: true,
    tags: ["sinh nhật", "giáng sinh", "dễ thương"],
    name: "Sinh nhật / Giáng sinh",
    description: "Thiệp chúc mini kẹp hộp quà: bìa sticker vui mắt, quét mã QR để mở quà.",
    title: "Chúc ngày thật vui",
    front: {
      background: { type: "preset", value: "plaid", overlayOpacity: 0 },
      elements: [
        icon("sparkle", 140, 150, 90, "#C9A227"),
        icon("sparkle", 1530, 150, 90, "#C9A227"),
        text(300, "Chúc cậu\nmột ngày\nthật rực rỡ!", 136, "Dancing Script", "#8E2424", {
          x: 120,
          width: 940,
        }),
        text(910, "GỬI KÈM NHIỀU NIỀM VUI NHỎ", 48, "Be Vietnam Pro", "#2F4A3A", {
          x: 120,
          width: 940,
        }),
        sticker("chuc-mung", 1160, 410, 380, -4),
        icon("star", 1310, 860, 90, "#C9A227"),
      ],
    },
    inside: {
      background: { type: "preset", value: "cream", overlayOpacity: 0 },
      elements: [
        text(124, "Chúc cậu thật vui,", 76, "Charm", "#2F4A3A", {
          x: 120,
          width: 1160,
          align: "left",
        }),
        text(
          244,
          "Chúc cậu một ngày rực rỡ\nvà thật nhiều niềm vui nhỏ.",
          52,
          "Cormorant Garamond",
          "#5C524B",
          { x: 120, width: 1160, align: "left" },
        ),
        qr(1360, 120, 280, "#2F4A3A", "star"),
        linedArea(120, 452, 1520, 480, "#7A7067"),
        ...signatureBlock("#2F4A3A", "#7A7067"),
      ],
    },
    envelope: {
      monogram: "HPBD ★",
      line: "Kẹp kèm thật nhiều niềm vui nhỏ gửi cậu.",
    },
    envelopeColor: "#E8DEC8",
    waxSealColor: "#2F4A3A",
    web: {
      audio: { enabled: false, trackId: "festive-1", startTime: 0, volume: 0.4 },
      blocks: {
        acceptButton: {
          enabled: true,
          question: "Nhận hết lời chúc và niềm vui này nha?",
          yesText: "Nhận luôn nè!",
          noText: "Xin thêm chút may mắn",
          dodgeNo: false,
        },
        reply: {
          enabled: true,
          prompt: "Nhắn lại vài dòng cảm ơn hoặc ước điều gì đó ✨",
          placeholder: "Gửi lại vài dòng cho người tặng thiệp...",
          quickReactions: ["Đã nhận quà & lời chúc 🎁", "Cảm ơn cậu nhiều ❤️", "Vui quá đi 🥳"],
        },
      },
    },
  },
  ...TEMPLATE_VARIANTS,
];

/** 4 mẫu mặc định, mỗi dịp một mẫu, theo thứ tự dịp. */
export const TEMPLATES: Template[] = TEMPLATE_LIBRARY.filter((template) => template.isDefault);

/** Mẫu của một dịp, mẫu mặc định đứng đầu. */
export const templatesFor = (type: TemplateType): Template[] =>
  TEMPLATE_LIBRARY.filter((t) => t.type === type).sort(
    (a, b) => Number(Boolean(b.isDefault)) - Number(Boolean(a.isDefault)),
  );

/** Lọc thư viện theo dịp, "all" là tất cả; xếp theo dịp, mẫu mặc định đứng đầu (AC-21.3). */
export const filterTemplates = (occasion: TemplateType | "all"): Template[] =>
  (occasion === "all" ? TEMPLATE_TYPES : [occasion]).flatMap(templatesFor);

export type TemplateTopic = TemplateType | "all" | "seasonal";

const SEASONAL_IDS = new Set([
  "holiday-noel",
  "holiday-noel-snow",
  "holiday-tet-red",
  "holiday-tet-mai",
]);

export const isSeasonalTemplate = (template: Template): boolean => SEASONAL_IDS.has(template.id);

/** Lọc thư viện mẫu theo chủ đề hiển thị (có thêm nhóm nổi bật Noel & Tết). */
export function filterTemplatesByTopic(topic: TemplateTopic): Template[] {
  if (topic === "seasonal") return TEMPLATE_LIBRARY.filter(isSeasonalTemplate);
  return filterTemplates(topic);
}

export interface TemplateGroup {
  id: string;
  title: string;
  subtitle: string;
  badge?: string;
  templates: Template[];
}

/** Sắp xếp toàn bộ thư viện thành các nhóm chủ đề ngăn nắp, ưu tiên Noel & Tết lên đầu. */
export function groupedTemplates(): TemplateGroup[] {
  const seasonal = TEMPLATE_LIBRARY.filter(isSeasonalTemplate);
  const birthday = templatesFor("holiday").filter((t) => !isSeasonalTemplate(t));
  return [
    {
      id: "seasonal",
      title: "Mùa lễ hội · Noel & Tết",
      subtitle:
        "Mẫu thiết kế sẵn cho Giáng sinh và Tết Nguyên Đán — có hiệu ứng tuyết rơi, pháo hoa và thẻ cào lộc.",
      badge: "Nổi bật mùa này",
      templates: seasonal,
    },
    {
      id: "confession",
      title: "Tỏ tình & Kỷ niệm",
      subtitle: "Gửi lời bày tỏ kèm nút Đồng ý, dòng kỷ niệm và nhạc nền lãng mạn.",
      templates: templatesFor("confession"),
    },
    {
      id: "wedding",
      title: "Mời cưới & Đính hôn",
      subtitle: "Thiệp mời mini kèm trang web RSVP xác nhận tham dự và đếm ngược ngày vui.",
      templates: templatesFor("wedding"),
    },
    {
      id: "dinner",
      title: "Mời ăn & Hẹn hò",
      subtitle: "Rủ đi ăn, cà phê hoặc hẹn cuối tuần kèm bình chọn món/địa điểm.",
      templates: templatesFor("dinner"),
    },
    {
      id: "birthday",
      title: "Sinh nhật & Dịp đặc biệt",
      subtitle: "Chúc mừng sinh nhật và các dịp kỷ niệm cùng bạn bè, người thân.",
      templates: birthday,
    },
  ];
}

/** Tìm theo id mẫu; không có thì coi là tên dịp và trả mẫu mặc định của dịp đó. */
export const findTemplate = (idOrType: string | null | undefined): Template | undefined =>
  TEMPLATE_LIBRARY.find((template) => template.id === idOrType) ??
  TEMPLATES.find((template) => template.type === idOrType);

const toElements = (face: FaceId, prefix: string, drafts: Draft[]): CanvasElement[] =>
  drafts.map((element, zIndex) => ({
    rotation: 0,
    ...element,
    id: `${prefix}-${face}-${zIndex}`,
    zIndex,
  }));

/**
 * Trả về bản sao độc lập, sửa trong editor không làm đổi mẫu gốc.
 * Nhận id mẫu hoặc tên dịp (mẫu mặc định); kết quả của 4 mẫu mặc định giữ nguyên (AC-21.2).
 */
export function createFromTemplate(idOrType: string): LetterPayload {
  const template = findTemplate(idOrType);
  if (!template) throw new Error(`Không có mẫu "${idOrType}"`);
  const type = template.type;
  const base = blankLetter(type);
  return structuredClone({
    ...base,
    title: template.title,
    canvas_data: {
      ...base.canvas_data,
      faces: {
        front: {
          background: template.front.background,
          elements: toElements("front", template.id, template.front.elements),
        },
        inside: {
          background: template.inside.background,
          elements: toElements("inside", template.id, template.inside.elements),
        },
      },
      envelope: { ...base.canvas_data.envelope, ...template.envelope },
    },
    web_config: {
      ...base.web_config,
      ...template.web,
      envelopeColor: template.envelopeColor,
      waxSealColor: template.waxSealColor,
      style: template.style ?? defaultWebStyle(type),
      sections: template.sections ?? defaultWebSections(type),
    },
  });
}

/**
 * Tạo bản nháp hoàn chỉnh sẵn nội dung trang web (mở đầu, lời bày tỏ, tương tác, lời kết)
 * khi người dùng chọn mẫu trong trình soạn, để có thể thử/xem trước trọn vẹn ngay lập tức.
 * Ngày mẫu đã tới hoặc sắp tới được dời theo `now`.
 */
export function createReadyLetterFromTemplate(idOrType: string, now = new Date()): LetterPayload {
  const doc = createFromTemplate(idOrType);
  const template = findTemplate(idOrType);
  if (template && !template.sections) {
    doc.web_config.sections = readyWebSections(template.type);
  }
  return refreshSampleDates(doc, now);
}
