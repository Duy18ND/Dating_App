import rawDefaults from "./web-defaults.json";
import type { CounterMode, TemplateType, WebSection } from "@/types/letter";

type RawSection =
  | { type: "hero"; lead: string }
  | { type: "first_day"; text: string }
  | { type: "memories"; items: { caption: string }[] }
  | { type: "reasons"; items: string[] }
  | { type: "counter"; label: string; mode: CounterMode }
  | { type: "message"; title: string; body: string }
  | { type: "interact" }
  | { type: "ending"; text: string };

const DEFAULTS = rawDefaults as Record<TemplateType, RawSection[]>;

const DEFAULT_DATES: Record<TemplateType, { firstDay?: string; counter: string }> = {
  confession: { firstDay: "2025-10-14", counter: "2025-10-14" },
  wedding: { counter: "2027-01-10" },
  dinner: { counter: "2026-12-05" },
  holiday: { counter: "2026-12-25" },
};

const DEFAULT_SIGNATURES: Record<TemplateType, string> = {
  confession: "Từ người hay ngại",
  wedding: "Cô dâu & Chú rể",
  dinner: "Người mời cực có tâm",
  holiday: "Bạn thân của cậu",
};

const CLEAN_HERO_LEAD: Record<TemplateType, string> = {
  confession: "Có vài điều nhỏ mình muốn gửi riêng cho cậu.",
  wedding: "Rất mong có bạn chung vui trong ngày trọng đại của tụi mình.",
  dinner: "Cho phép mình mời cậu một bữa thật ngon nhé.",
  holiday: "Gửi cậu một tấm thiệp nhỏ kèm thật nhiều niềm vui.",
};

const CLEAN_MESSAGE_TITLE: Record<TemplateType, string> = {
  confession: "Lời muốn gửi cậu",
  wedding: "Lời mời thân thương",
  dinner: "Lời hẹn của tụi mình",
  holiday: "Lời chúc gửi cậu",
};

/** Nội dung mẫu hoàn chỉnh, tự nhiên (không có ngoặc vuông [...]) để khách mở là thấy lá thư đẹp ngay. */
const READY_WEB_COPY: Record<
  TemplateType,
  {
    hero: string;
    messageTitle?: string;
    messageBody?: string;
    reasons?: string[];
    counterLabel?: string;
    ending: string;
  }
> = {
  confession: {
    hero: "Tờ giấy trong phong bì là phần riêng tư, còn trang nhỏ này giữ vài điều mình muốn nói với cậu.",
    messageTitle: "Điều mình muốn nói với cậu",
    messageBody:
      "Mình không giỏi nói mấy lời hoa mỹ, nên mới làm chiếc thiệp nhỏ này kèm thêm một góc riêng trên web gửi cho cậu.\n\nCảm ơn cậu vì đã xuất hiện thật dịu dàng, biến những ngày bình thường nhất thành khoảng thời gian mình luôn mong chờ. Nếu cậu cũng có chút rung động giống mình, trả lời câu hỏi bên dưới nhé.",
    reasons: [
      "Cậu luôn lắng nghe mình kể đủ thứ chuyện nhỏ xíu trong ngày.",
      "Ở cạnh cậu mình luôn thấy nhẹ nhàng và thoải mái là chính mình.",
      "Cậu khiến những ngày bình thường nhất cũng thành ngày mình muốn nhớ.",
    ],
    ending:
      "Dù cậu chọn thế nào, cảm ơn cậu đã đọc hết đến dòng này. Giữ tấm thiệp giấy lại làm kỷ niệm nha.",
  },
  wedding: {
    hero: "Sau một chặng đường đủ dài để hiểu và thương nhau, tụi mình sắp bước sang chương mới và rất mong có bạn chung vui.",
    counterLabel: "Đếm ngược tới ngày tiệc thành hôn của chúng mình",
    ending: "Sự có mặt của bạn là món quà trọn vẹn nhất với hai đứa mình. Hẹn gặp bạn trong ngày vui nhé!",
  },
  dinner: {
    hero: "Tuần này bận rộn đủ rồi, cho phép mình mời cậu một bữa thật ngon để nạp lại năng lượng nha.",
    counterLabel: "Đếm ngược tới giờ lên đồ đi ăn tối",
    ending: "Chốt món xong nhớ giữ bụng thật đói nha! Tới giờ mình qua đón.",
  },
  holiday: {
    hero: "Có những lời chúc nhắn qua chat thấy hơi vội, nên mình làm tấm thiệp mini kèm một góc nhỏ trên web gửi riêng cho cậu.",
    messageTitle: "Lời chúc gửi riêng cho cậu",
    messageBody:
      "Chúc cậu luôn khỏe mạnh, ngủ đủ giấc, ít phải bận lòng vì mấy chuyện không đáng và gặp toàn người tử tế quanh mình.\n\nCảm ơn cậu vì đã luôn đồng hành, chia sẻ từ những lúc vui hết nấc tới mấy hôm mệt cần người ngồi nghe. Hôm nay cứ gác hết việc lại và tận hưởng trọn vẹn ngày của mình nha!",
    ending: "Chúc cậu một ngày thật rực rỡ và ấm áp. Lúc nào rảnh hẹn nhau một bữa nha!",
  },
};

/**
 * Bộ phần trang web hoàn chỉnh sẵn nội dung tự nhiên khi người dùng chọn mẫu trong trình soạn.
 * Người dùng có thể xem trước / xuất bản ngay hoặc chạm trực tiếp từng phần để chỉnh theo ý mình.
 */
export function readyWebSections(type: TemplateType): WebSection[] {
  const copy = READY_WEB_COPY[type];
  const dates = DEFAULT_DATES[type];
  return defaultWebSections(type, "editor").map((section): WebSection => {
    switch (section.type) {
      case "hero":
        return { ...section, enabled: true, lead: copy.hero };
      case "message":
        return copy.messageBody
          ? {
              ...section,
              enabled: true,
              title: copy.messageTitle ?? section.title,
              body: copy.messageBody,
            }
          : section;
      case "reasons":
        return copy.reasons
          ? { ...section, enabled: true, items: [...copy.reasons] }
          : section;
      case "counter":
        return copy.counterLabel
          ? { ...section, enabled: true, date: dates.counter, label: copy.counterLabel }
          : section;
      case "ending":
        return {
          ...section,
          enabled: true,
          text: copy.ending,
          signature: DEFAULT_SIGNATURES[type],
        };
      default:
        return section;
    }
  });
}

/**
 * Nội dung trang web cuộn dọc mặc định cho 4 mẫu:
 * - `editor` (mặc định): gọn gàng, không nhồi text demo thừa có dấu `[...]`, chỉ bật sẵn các phần chính.
 * - `preview`: dùng cho `/xem-thu/[mau]` để khách xem thử thấy đủ nội dung mẫu T-35.
 */
export function defaultWebSections(
  type: TemplateType,
  mode: "editor" | "preview" = "editor",
): WebSection[] {
  const list = DEFAULTS[type] ?? [];
  const dates = DEFAULT_DATES[type];
  const isPreview = mode === "preview";

  return list.map((section, idx): WebSection => {
    const id = `${type}-sec-${idx}`;
    switch (section.type) {
      case "hero":
        return {
          id,
          type: "hero",
          enabled: true,
          lead: isPreview ? section.lead : CLEAN_HERO_LEAD[type],
        };
      case "first_day":
        return {
          id,
          type: "first_day",
          enabled: isPreview,
          date: isPreview ? dates.firstDay : undefined,
          text: isPreview ? section.text : "",
        };
      case "memories":
        return {
          id,
          type: "memories",
          enabled: isPreview,
          title:
            type === "wedding"
              ? "Chuyện tình của tụi mình"
              : type === "holiday"
                ? "Album kỷ niệm nhỏ"
                : "Những khoảnh khắc đáng nhớ",
          items: isPreview
            ? section.items.map((item, mIdx) => ({
                id: `${type}-mem-${mIdx}`,
                caption: item.caption,
              }))
            : [{ id: `${type}-mem-0`, caption: "" }],
        };
      case "reasons":
        return {
          id,
          type: "reasons",
          enabled: isPreview,
          title: "Điều mình thích ở cậu",
          items: isPreview ? [...section.items] : [""],
        };
      case "counter":
        return {
          id,
          type: "counter",
          enabled: isPreview,
          date: isPreview ? dates.counter : "",
          label: isPreview ? section.label : "",
          mode: section.mode,
        };
      case "message":
        return {
          id,
          type: "message",
          enabled: true,
          title: isPreview ? section.title : CLEAN_MESSAGE_TITLE[type],
          body: isPreview ? section.body : "",
        };
      case "interact":
        return { id, type: "interact", enabled: true };
      case "ending":
        return {
          id,
          type: "ending",
          enabled: true,
          text: isPreview ? section.text : "",
          signature: isPreview ? DEFAULT_SIGNATURES[type] : "",
        };
    }
  });
}
