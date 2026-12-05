import { icon, linedArea, qr, sticker, text, type FaceDraft } from "@/lib/template-parts";
import type { FontName } from "@/lib/font-names";
import type { Template } from "@/lib/templates";
import type { BackgroundConfig, WebConfig, WebSection } from "@/types/letter";

// 8 mẫu bổ sung (T-70, chốt C-10: 3 mẫu mỗi dịp). Không có ảnh tải lên: chỉ chữ, icon,
// sticker trong kho, nền giấy và màu. Câu chữ là gợi ý để người tạo sửa.

const paper = (value: string): BackgroundConfig => ({ type: "preset", value, overlayOpacity: 0 });
const solid = (value: string): BackgroundConfig => ({ type: "color", value, overlayOpacity: 0 });

/** Mặt sau chung: lời nhắn bên trái, QR góc trên phải, vùng dòng kẻ và chữ ký. */
function insideFace(options: {
  background: BackgroundConfig;
  greeting: string;
  note: string;
  headingFont: FontName;
  accent: string;
  muted?: string;
  qrIcon?: string;
}): FaceDraft {
  const { background, greeting, note, headingFont, accent, muted = "#6B6057", qrIcon } = options;
  const left = { x: 120, width: 1160, align: "left" as const };
  const sign = { x: 1020, width: 620, align: "right" as const };
  return {
    background,
    elements: [
      text(124, greeting, 76, headingFont, accent, left),
      text(244, note, 52, "Cormorant Garamond", "#4A423C", left),
      qr(1360, 120, 280, accent, qrIcon),
      linedArea(120, 452, 1520, 480, muted),
      text(970, "Ký tên,", 52, "Dancing Script", muted, sign),
      text(1042, "— Tên của bạn", 66, "Dancing Script", accent, sign),
    ],
  };
}

type SectionBody = WebSection extends infer S
  ? S extends WebSection
    ? Omit<S, "id" | "enabled">
    : never
  : never;

/** Đánh id cho từng phần và bật sẵn tất cả. */
const sections = (prefix: string, list: SectionBody[]): WebSection[] =>
  list.map((body, index) => ({ ...body, id: `${prefix}-sec-${index}`, enabled: true }) as WebSection);

const hero = (lead: string): SectionBody => ({ type: "hero", lead });
const message = (title: string, body: string): SectionBody => ({ type: "message", title, body });
const reasons = (title: string, items: string[]): SectionBody => ({ type: "reasons", title, items });
const ending = (text: string): SectionBody => ({ type: "ending", text, signature: "" });
const interact: SectionBody = { type: "interact" };

const audio = (trackId: string): WebConfig["audio"] => ({
  enabled: false,
  trackId,
  startTime: 0,
  volume: 0.4,
});

const accept = (question: string, yesText: string, noText: string, dodgeNo = true) => ({
  enabled: true,
  question,
  yesText,
  noText,
  dodgeNo,
});

const reply = (prompt: string, quickReactions: string[]) => ({
  enabled: true,
  prompt,
  placeholder: "Viết vài dòng gửi lại...",
  quickReactions,
});

export const TEMPLATE_VARIANTS: Template[] = [
  // ---------- Tỏ tình / Kỷ niệm ----------
  {
    id: "confession-night",
    type: "confession",
    tags: ["tỏ tình", "đêm sao", "lãng mạn"],
    name: "Đêm nhiều sao",
    description: "Tông xanh đêm điểm ánh vàng, trang web nền sao lấp lánh.",
    title: "Dưới bầu trời đêm",
    front: {
      background: solid("#EEF1F8"),
      elements: [
        icon("star", 560, 190, 80, "#A8894F"),
        icon("sparkle", 800, 130, 160, "#243B5A"),
        icon("star", 1120, 190, 80, "#A8894F"),
        text(390, "Giữa muôn vì sao\nmình thấy cậu", 128, "Dancing Script", "#243B5A", {
          x: 180,
          width: 1400,
        }),
        text(880, "Mở ra khi trời đã tối nhé", 56, "Cormorant Garamond", "#4A5670", {
          x: 180,
          width: 1400,
        }),
      ],
    },
    inside: insideFace({
      background: solid("#EEF1F8"),
      greeting: "Gửi cậu,",
      note: "Quét mã, đeo tai nghe\nvà đọc chầm chậm thôi nha.",
      headingFont: "Dancing Script",
      accent: "#243B5A",
      muted: "#5A6580",
      qrIcon: "star",
    }),
    envelope: { monogram: "u ☆", line: "Có một bầu trời nhỏ ở bên trong." },
    envelopeColor: "#24304A",
    waxSealColor: "#C9A227",
    web: {
      audio: audio("romantic-2"),
      blocks: {
        acceptButton: accept("Cậu muốn ngắm sao cùng mình chứ?", "Muốn chứ", "Để mình nghĩ đã"),
        reply: reply("Nhắn lại cho mình vài dòng nhé 🌙", ["Mình đọc rồi 🌙", "Cảm động quá 🥺"]),
      },
    },
    style: { theme: "starry_night", intensity: "medium" },
    sections: sections("confession-night", [
      hero("Có một điều mình giữ khá lâu, tối nay muốn kể cậu nghe."),
      message(
        "Điều mình muốn nói",
        "Mình không giỏi nói những lời lớn lao.\n\nChỉ là mỗi khi có chuyện vui, người đầu tiên mình muốn kể là cậu.",
      ),
      reasons("Vì sao lại là cậu", [
        "Cậu lắng nghe thật lòng",
        "Ở cạnh cậu, mình được là chính mình",
        "Cậu cười là mình cũng vui theo",
      ]),
      interact,
      ending("Dù câu trả lời thế nào, cảm ơn cậu đã đọc đến đây."),
    ]),
  },
  {
    id: "confession-diary",
    type: "confession",
    tags: ["kỷ niệm", "nhật ký", "giấy ô ly"],
    name: "Nhật ký tụi mình",
    description: "Giấy vở ô ly, nét viết tay; kể lại những kỷ niệm của hai người.",
    title: "Trang nhật ký cho cậu",
    front: {
      background: paper("grid"),
      elements: [
        icon("tulip", 150, 170, 190, "#B0566B"),
        icon("flower", 1440, 860, 170, "#B0566B"),
        text(300, "Nhật ký\ncủa tụi mình", 150, "Mali", "#5A4636", { x: 360, width: 1040 }),
        text(790, "Những ngày bình thường\nmà mình nhớ mãi", 60, "Patrick Hand", "#7A5A48", {
          x: 360,
          width: 1040,
        }),
        icon("squiggle", 810, 1000, 140, "#B0566B"),
      ],
    },
    inside: insideFace({
      background: paper("grid"),
      greeting: "Cậu ơi,",
      note: "Mình gom vài kỷ niệm vào đây.\nQuét mã để lật từng trang nhé.",
      headingFont: "Mali",
      accent: "#5A4636",
      muted: "#7A6A5C",
      qrIcon: "heart",
    }),
    envelope: { monogram: "♡", line: "Mở ra là thấy lại những ngày vui." },
    envelopeColor: "#E8D2A6",
    waxSealColor: "#B0566B",
    web: {
      audio: audio("romantic-1"),
      blocks: {
        reply: reply("Cậu nhớ nhất kỷ niệm nào? Kể mình nghe với", [
          "Nhớ hết luôn ❤️",
          "Mình cũng thương cậu",
        ]),
      },
    },
    style: { theme: "doodle", intensity: "light", textReveal: "lines", photo: "polaroid" },
    sections: sections("confession-diary", [
      hero("Lật từng trang, thấy lại chuyện của tụi mình."),
      {
        type: "memories",
        title: "Những khoảnh khắc đáng nhớ",
        items: [
          { id: "confession-diary-m0", caption: "Lần đầu tụi mình nói chuyện lâu đến quên giờ." },
          { id: "confession-diary-m1", caption: "Buổi chiều mưa phải trú chung một mái hiên." },
        ],
      },
      message("Lời nhắn cuối trang", "Mình mong còn viết thêm thật nhiều trang nữa cùng cậu."),
      interact,
      ending("Hẹn cậu ở trang tiếp theo."),
    ]),
  },
  // ---------- Mời cưới / Đính hôn ----------
  {
    id: "wedding-sage",
    type: "wedding",
    tags: ["cưới", "xanh lá", "tối giản"],
    name: "Cưới xanh lá",
    description: "Tông xanh lá dịu với cành lá, hợp tiệc ngoài trời.",
    title: "Mời bạn đến chung vui",
    front: {
      background: paper("sage"),
      elements: [
        icon("leaf", 200, 180, 170, "#4F6F52"),
        icon("branch", 1390, 180, 170, "#4F6F52"),
        text(200, "WE ARE GETTING MARRIED", 54, "Cormorant Garamond", "#2F4A3A", {
          x: 420,
          width: 920,
        }),
        text(400, "Tên cô dâu\n&\nTên chú rể", 136, "Great Vibes", "#2F4A3A", {
          x: 330,
          width: 1100,
        }),
        text(960, "10 . 01 . 2027", 68, "Cormorant Garamond", "#2F4A3A", { x: 330, width: 1100 }),
      ],
    },
    inside: insideFace({
      background: paper("sage"),
      greeting: "Thân mời bạn",
      note: "17:30 · Chủ nhật, 10.01.2027\nĐịa điểm: (điền tên nơi tổ chức)",
      headingFont: "Playfair Display",
      accent: "#2F4A3A",
      muted: "#5E7360",
      qrIcon: "rings",
    }),
    envelope: { monogram: "A & B", line: "Sự có mặt của bạn là niềm vui của chúng mình." },
    envelopeColor: "#DDEBD8",
    waxSealColor: "#2F4A3A",
    web: {
      audio: audio("wedding-2"),
      blocks: {
        acceptButton: accept("Bạn đến chung vui với tụi mình chứ?", "Chắc chắn rồi", "Mình xin lỗi", false),
        reply: reply("Gửi lời chúc đến cô dâu chú rể", ["Chúc mừng hạnh phúc 🎉", "Trăm năm bên nhau 💚"]),
      },
    },
    style: { theme: "warm_letter", intensity: "light", accent: "#2F4A3A", particle: "petals" },
    sections: sections("wedding-sage", [
      hero("Tụi mình sắp về chung một nhà."),
      { type: "counter", date: "2027-01-10", label: "ngày nữa đến lễ cưới", mode: "until" },
      message(
        "Lời mời",
        "Trân trọng mời bạn đến dự lễ cưới của chúng mình.\n\nThời gian và địa điểm ghi trên tấm thiệp.",
      ),
      interact,
      ending("Hẹn gặp bạn trong ngày vui!"),
    ]),
  },
  {
    id: "wedding-blush",
    type: "wedding",
    tags: ["cưới", "hồng phấn", "ngọt ngào"],
    name: "Cưới hồng phấn",
    description: "Nền hồng phấn mềm mại, hiệu ứng tim bay trên trang web.",
    title: "Ngày chung đôi",
    front: {
      background: paper("blush"),
      elements: [
        icon("wreath", 790, 150, 180, "#B0566B"),
        text(390, "Tên cô dâu\n&\nTên chú rể", 132, "Dancing Script", "#8E3B55", {
          x: 330,
          width: 1100,
        }),
        text(930, "Thiệp mời đám cưới", 62, "Cormorant Garamond", "#8E3B55", {
          x: 330,
          width: 1100,
        }),
        icon("heart-line", 840, 1030, 80, "#B0566B"),
      ],
    },
    inside: insideFace({
      background: paper("blush"),
      greeting: "Bạn thân mến,",
      note: "17:30 · Chủ nhật, 10.01.2027\nĐịa điểm: (điền tên nơi tổ chức)",
      headingFont: "Dancing Script",
      accent: "#8E3B55",
      muted: "#8A6270",
      qrIcon: "heart",
    }),
    envelope: { monogram: "A ♡ B", line: "Mời bạn đến chứng kiến ngày vui của chúng mình." },
    envelopeColor: "#F5D7DC",
    waxSealColor: "#B0566B",
    web: {
      audio: audio("wedding-1"),
      blocks: {
        reply: reply("Gửi tụi mình một lời chúc nhé 💕", ["Chúc mừng hai bạn 💕", "Mình sẽ đến!"]),
      },
    },
    style: { theme: "pastel", intensity: "medium", open: "ribbon", celebrate: "heart_rain" },
    sections: sections("wedding-blush", [
      hero("Một ngày thật đặc biệt, tụi mình muốn có bạn ở đó."),
      message("Chuyện của tụi mình", "Từ hai người xa lạ, tụi mình đã chọn đi cùng nhau thật lâu."),
      { type: "counter", date: "2027-01-10", label: "ngày nữa là đến ngày vui", mode: "until" },
      interact,
      ending("Cảm ơn bạn đã là một phần trong câu chuyện này."),
    ]),
  },
  // ---------- Mời ăn / Hẹn hò ----------
  {
    id: "dinner-coffee",
    type: "dinner",
    tags: ["cà phê", "hẹn hò", "mộc"],
    name: "Hẹn cà phê",
    description: "Giấy Kraft mộc, rủ nhau một buổi cà phê nhẹ nhàng.",
    title: "Cà phê không?",
    front: {
      background: paper("kraft"),
      elements: [
        icon("smile", 800, 150, 160, "#3F2A1D"),
        text(380, "Rảnh không,\nđi cà phê?", 156, "Mali", "#3F2A1D", { x: 180, width: 1400 }),
        text(880, "Một ly thôi, chuyện thì nhiều", 60, "Patrick Hand", "#3F2A1D", {
          x: 180,
          width: 1400,
        }),
        icon("underline", 805, 990, 150, "#3F2A1D"),
      ],
    },
    inside: insideFace({
      background: paper("cream"),
      greeting: "Lịch hẹn",
      note: "Thời gian: (điền ngày giờ)\nQuán: (điền tên quán)",
      headingFont: "Mali",
      accent: "#3F2A1D",
      muted: "#7A6250",
    }),
    envelope: { monogram: "☕", line: "Bên trong có một lời rủ rất dễ thương." },
    envelopeColor: "#C8A882",
    waxSealColor: "#3F2A1D",
    web: {
      audio: audio("fun-2"),
      blocks: {
        poll: {
          enabled: true,
          question: "Cậu thích đi lúc nào?",
          options: ["Sáng cuối tuần", "Chiều sau giờ làm", "Tối thảnh thơi"],
        },
        acceptButton: accept("Chốt buổi cà phê nha?", "Đi luôn", "Để hôm khác"),
        reply: reply("Muốn uống gì cứ nhắn trước nhé ☕", ["Đi chứ ☕", "Cậu bao nha 😆"]),
      },
    },
    style: { theme: "warm_letter", intensity: "light", particle: "none" },
    sections: sections("dinner-coffee", [
      hero("Lâu rồi chưa ngồi nói chuyện cho đã."),
      message("Kế hoạch", "Tìm một góc yên, gọi hai ly nước và kể nhau nghe dạo này thế nào."),
      interact,
      ending("Chờ cậu chốt giờ!"),
    ]),
  },
  {
    id: "dinner-weekend",
    type: "dinner",
    tags: ["đi chơi", "cuối tuần", "meme"],
    name: "Cuối tuần đi chơi",
    description: "Sọc vui mắt kèm sticker meme, cho bạn bè bình chọn đi đâu.",
    title: "Cuối tuần đi đâu?",
    front: {
      background: paper("stripes"),
      elements: [
        sticker("di-an-hong", 130, 780, 330, -8),
        sticker("chot-keo", 1300, 780, 330, 8),
        text(200, "CUỐI TUẦN\nĐI CHƠI HÔNG?", 144, "Baloo 2", "#7A2E1D", { x: 180, width: 1400 }),
        text(620, "Từ chối là hơi bị tiếc đó", 64, "Patrick Hand", "#2B2623", {
          x: 380,
          width: 1000,
        }),
      ],
    },
    inside: insideFace({
      background: paper("cream"),
      greeting: "Rủ thiệt đó!",
      note: "Quét mã để bình chọn chỗ đi\nrồi chốt kèo luôn nha.",
      headingFont: "Baloo 2",
      accent: "#7A2E1D",
      muted: "#6E5A4C",
      qrIcon: "smile",
    }),
    envelope: { monogram: "GO!", line: "Mở lẹ đi, có kèo mới nè." },
    envelopeColor: "#F2D7D5",
    waxSealColor: "#7A2E1D",
    web: {
      audio: audio("fun-1"),
      blocks: {
        poll: {
          enabled: true,
          question: "Tụi mình đi đâu đây?",
          options: ["Xem phim", "Đi dạo phố", "Ăn vặt", "Ra ngoại ô"],
        },
        acceptButton: accept("Chốt kèo cuối tuần này nha?", "Chốt!", "Bận mất rồi"),
        reply: reply("Còn muốn đi đâu nữa thì ghi vào đây", ["Chốt kèo 🔥", "Đi liền 🏃"]),
      },
    },
    style: { theme: "doodle", intensity: "rich", celebrate: "confetti" },
    sections: sections("dinner-weekend", [
      hero("Ở nhà mãi cũng chán, đi chơi thôi!"),
      reasons("Lý do nên đi", ["Có người rủ nhiệt tình", "Đồ ăn ngon đang chờ", "Ảnh đẹp mang về"]),
      interact,
      ending("Hẹn cuối tuần gặp nha!"),
    ]),
  },
  // ---------- Sinh nhật / Giáng sinh ----------
  {
    id: "holiday-birthday",
    type: "holiday",
    tags: ["sinh nhật", "tiệc", "rực rỡ"],
    name: "Tiệc sinh nhật",
    description: "Bóng bay, bánh kem và pháo giấy cho ngày sinh nhật thật vui.",
    title: "Chúc mừng sinh nhật",
    front: {
      background: paper("dots"),
      elements: [
        icon("balloons", 150, 160, 200, "#B83B63"),
        icon("party-popper", 1410, 160, 200, "#C9A227"),
        icon("cake", 780, 140, 200, "#8E3B55"),
        text(410, "Chúc mừng\nsinh nhật!", 156, "Lobster", "#8E3B55", { x: 180, width: 1400 }),
        sticker("sinh-nhat", 750, 880, 260),
      ],
    },
    inside: insideFace({
      background: paper("dots"),
      greeting: "Tuổi mới vui nha,",
      note: "Quét mã để mở quà\nrồi nhớ ước một điều nhé!",
      headingFont: "Baloo 2",
      accent: "#8E3B55",
      muted: "#8A6270",
      qrIcon: "gift",
    }),
    envelope: { monogram: "HPBD", line: "Có quà nhỏ cho người có tuổi mới." },
    envelopeColor: "#F5D7DC",
    waxSealColor: "#B83B63",
    web: {
      audio: audio("festive-1"),
      blocks: {
        reply: reply("Tuổi mới cậu ước gì?", ["Cảm ơn nha 🎂", "Vui quá đi 🥳", "Yêu thương 💕"]),
      },
    },
    style: { theme: "pastel", intensity: "rich", garland: "bunting", celebrate: "confetti" },
    sections: sections("holiday-birthday", [
      hero("Hôm nay là ngày của cậu!"),
      message("Lời chúc", "Chúc cậu tuổi mới mạnh khỏe, gặp nhiều may mắn và luôn có lý do để cười."),
      { type: "scratch", prompt: "Cào để mở điều bất ngờ", secret: "Cậu được tặng một bữa ăn tùy chọn!" },
      interact,
      ending("Chúc mừng sinh nhật một lần nữa!"),
    ]),
  },
  {
    id: "holiday-noel",
    type: "holiday",
    tags: ["giáng sinh", "noel", "mùa đông"],
    name: "Giáng sinh ấm áp",
    description: "Đỏ và xanh thông truyền thống, trang web đêm sao có dây đèn.",
    title: "Giáng sinh an lành",
    front: {
      background: solid("#F6F1E6"),
      elements: [
        icon("star", 800, 130, 160, "#A8894F"),
        icon("branch", 160, 200, 200, "#2F4A3A"),
        icon("leaf", 1400, 200, 200, "#2F4A3A"),
        text(390, "Giáng sinh\nan lành", 168, "Great Vibes", "#8E2424", { x: 180, width: 1400 }),
        text(910, "Gửi cậu một mùa đông thật ấm", 60, "Cormorant Garamond", "#2F4A3A", {
          x: 180,
          width: 1400,
        }),
      ],
    },
    inside: insideFace({
      background: solid("#F6F1E6"),
      greeting: "Merry Christmas,",
      note: "Quét mã để nghe nhạc Noel\nvà nhận lời chúc của mình.",
      headingFont: "Playfair Display",
      accent: "#2F4A3A",
      muted: "#5E7360",
      qrIcon: "star",
    }),
    envelope: { monogram: "★", line: "Một chút ấm áp gửi cậu mùa này." },
    envelopeColor: "#F4E9DA",
    waxSealColor: "#8E2424",
    web: {
      audio: audio("festive-2"),
      blocks: {
        reply: reply("Gửi lại mình một lời chúc nhé 🎄", ["Giáng sinh vui vẻ 🎄", "Ấm áp quá ❤️"]),
      },
    },
    style: { theme: "starry_night", intensity: "medium", particle: "snow", garland: "lights" },
    sections: sections("holiday-noel", [
      hero("Mùa lạnh về rồi, nhớ giữ ấm nha."),
      message("Lời chúc Giáng sinh", "Chúc cậu một mùa lễ an lành, đủ ấm và đủ vui bên những người cậu thương."),
      interact,
      ending("Giáng sinh vui vẻ!"),
    ]),
  },
  {
    id: "holiday-noel-snow",
    type: "holiday",
    tags: ["noel", "giáng sinh", "tuyết", "thẻ cào"],
    name: "Đêm Noel tuyết rơi",
    description: "Nền đêm xanh thẫm, hiệu ứng tuyết rơi và thẻ cào mở quà Giáng sinh bí mật.",
    title: "Đêm Noel an lành",
    front: {
      background: paper("midnight"),
      elements: [
        icon("star", 805, 130, 150, "#E6C98F"),
        icon("sparkle", 210, 220, 110, "#E6C98F"),
        icon("sparkle", 1440, 220, 110, "#E6C98F"),
        text(340, "Đêm Noel\nAn Lành", 164, "Great Vibes", "#F8F3E6", { x: 180, width: 1400 }),
        text(860, "Có một món quà nhỏ gửi riêng cho cậu", 58, "Cormorant Garamond", "#E6C98F", {
          x: 180,
          width: 1400,
        }),
        icon("gift", 820, 980, 120, "#E6C98F"),
      ],
    },
    inside: insideFace({
      background: paper("cream"),
      greeting: "Merry Christmas,",
      note: "Quét mã QR để ngắm tuyết rơi,\nnghe nhạc Noel và cào mở quà bí mật nhé.",
      headingFont: "Playfair Display",
      accent: "#1F3550",
      muted: "#5A6B80",
      qrIcon: "gift",
    }),
    envelope: { monogram: "NOEL", line: "Mở phong bì để nhận điều ước đêm Giáng sinh." },
    envelopeColor: "#2C3E55",
    waxSealColor: "#8E2424",
    web: {
      audio: audio("festive-2"),
      blocks: {
        acceptButton: accept("Đêm Noel đi dạo đón gió lạnh với mình nhé?", "Đi luôn", "Hẹn hôm khác"),
        reply: reply("Gửi lại mình một điều ước Giáng sinh ❄️", ["Giáng sinh an lành 🎄", "Thích món quà quá 🎁"]),
      },
    },
    style: {
      theme: "starry_night",
      intensity: "rich",
      open: "ribbon",
      particle: "snow",
      garland: "lights",
      celebrate: "fireworks",
    },
    sections: sections("holiday-noel-snow", [
      hero("Ngoài trời bắt đầu lạnh rồi, gửi cậu một chút ấm áp đêm Giáng sinh."),
      message(
        "Điều ước đêm Noel",
        "Chúc cậu một mùa Giáng sinh thật bình yên, đi đâu cũng gặp người thương mình và lúc nào cũng có một bàn tay ấm bên cạnh.\n\nCào thẻ bên dưới để mở món quà nhỏ mình chuẩn bị nhé!",
      ),
      {
        type: "scratch",
        prompt: "Cào nhẹ để mở quà Noel bí mật",
        secret: "Một buổi đi uống cacao nóng + chụp ảnh đèn Giáng sinh (mình khao)!",
      },
      interact,
      ending("Chúc cậu một đêm Noel thật nhiều tiếng cười!"),
    ]),
  },
  {
    id: "holiday-tet-red",
    type: "holiday",
    tags: ["tết", "năm mới", "lì xì", "thẻ cào"],
    name: "Chúc Tết sum vầy",
    description: "Đỏ son lì xì ánh vàng, vuốt xé mép phong bì và thẻ cào rút lộc đầu xuân.",
    title: "Chúc mừng năm mới",
    front: {
      background: solid("#9E1F1F"),
      elements: [
        icon("sparkle", 220, 180, 110, "#F2C96B"),
        icon("sparkle", 1430, 180, 110, "#F2C96B"),
        icon("flower", 805, 130, 150, "#F2C96B"),
        text(340, "Chúc Mừng\nNăm Mới", 160, "Playfair Display", "#FFF6DC", {
          x: 180,
          width: 1400,
        }),
        text(860, "An khang · Thịnh vượng · Vạn sự như ý", 56, "Cormorant Garamond", "#F2C96B", {
          x: 180,
          width: 1400,
        }),
        icon("wreath", 815, 980, 130, "#F2C96B"),
      ],
    },
    inside: insideFace({
      background: paper("parchment"),
      greeting: "Chúc Xuân mới,",
      note: "Quét mã QR để bóc bao lì xì lời chúc\nvà rút quẻ lộc đầu năm nhé!",
      headingFont: "Playfair Display",
      accent: "#9E1F1F",
      muted: "#7A5B3A",
      qrIcon: "flower",
    }),
    envelope: { monogram: "TẾT", line: "Gửi trao bình an và may mắn ngày đầu xuân." },
    envelopeColor: "#9E1F1F",
    waxSealColor: "#C9A227",
    web: {
      audio: audio("festive-1"),
      blocks: {
        reply: reply("Gửi lại mình lời chúc đầu năm nhé 🧧", [
          "Chúc mừng năm mới 🧧",
          "Vạn sự như ý ✨",
          "Tết nhớ hẹn gặp nha 🍵",
        ]),
      },
    },
    style: {
      theme: "warm_letter",
      intensity: "rich",
      accent: "#9E1F1F",
      open: "tear",
      particle: "petals",
      garland: "lights",
      celebrate: "fireworks",
    },
    sections: sections("holiday-tet-red", [
      hero("Khép lại một năm thật nhiều cố gắng, chúc cậu đón xuân mới bình an và rực rỡ."),
      { type: "counter", date: "2027-02-06", label: "Đếm ngược tới Tết Nguyên Đán", mode: "until" },
      message(
        "Lời chúc đầu xuân",
        "Chúc cậu và gia đình năm mới dồi dào sức khỏe, công việc hanh thông, học gì hiểu nấy, làm gì cũng gặp may mắn.\n\nCào thẻ bên dưới để rút một quẻ lộc đầu năm từ mình nhé!",
      ),
      {
        type: "scratch",
        prompt: "Cào để rút quẻ lộc đầu xuân",
        secret: "Quẻ Đại Cát: Năm nay tiền vào như nước, chuyện vui tự tìm tới và có 1 kèo cà phê đầu xuân mình mời!",
      },
      interact,
      ending("Chúc mừng năm mới! Hẹn sớm gặp nhau du xuân nhé."),
    ]),
  },
  {
    id: "holiday-tet-mai",
    type: "holiday",
    tags: ["tết", "hoa mai", "xuân", "năm mới"],
    name: "Sắc xuân hoa mai",
    description: "Nền kem nắng xuân thanh lịch, điểm sắc vàng mai và danh sách điều ước năm mới.",
    title: "Tết bình an, xuân như ý",
    front: {
      background: solid("#FDF6E3"),
      elements: [
        icon("branch", 170, 170, 190, "#C9931E"),
        icon("flower", 1410, 180, 170, "#C9931E"),
        icon("sparkle", 825, 130, 110, "#C9931E"),
        text(330, "Tết Bình An\nXuân Như Ý", 156, "Dancing Script", "#8E2424", {
          x: 180,
          width: 1400,
        }),
        text(860, "Gửi trọn yêu thương ngày đầu năm", 58, "Cormorant Garamond", "#7A5B2A", {
          x: 180,
          width: 1400,
        }),
        icon("flower", 820, 985, 120, "#C9931E"),
      ],
    },
    inside: insideFace({
      background: paper("cream"),
      greeting: "Xuân an lành,",
      note: "Quét mã QR để mở thiệp chúc Tết\nvà xem những lời chúc dành riêng cho cậu.",
      headingFont: "Dancing Script",
      accent: "#8E2424",
      muted: "#7A5B2A",
      qrIcon: "flower",
    }),
    envelope: { monogram: "XUÂN", line: "Một tấm thiệp xuân gửi cậu thật nhiều may mắn." },
    envelopeColor: "#F3DFB1",
    waxSealColor: "#8E2424",
    web: {
      audio: audio("festive-1"),
      blocks: {
        acceptButton: accept("Mùng mấy tụi mình hẹn đi cà phê du xuân nhé?", "Chốt kèo du xuân", "Nhắn sau nha", false),
        reply: reply("Năm mới cậu mong điều gì nhất? 🌸", [
          "Bình an & khỏe mạnh 🌸",
          "Công việc thuận lợi ✨",
          "Chúc cậu cũng vậy nha ❤️",
        ]),
      },
    },
    style: {
      theme: "warm_letter",
      intensity: "medium",
      accent: "#8E2424",
      open: "wax_seal",
      particle: "petals",
      garland: "bunting",
      celebrate: "fireworks",
    },
    sections: sections("holiday-tet-mai", [
      hero("Chúc cậu một mùa xuân thật dịu dàng, đủ đầy niềm vui và trọn vẹn bên người thân."),
      reasons("3 điều mình chúc cậu trong năm mới", [
        "Mỗi ngày thức dậy đều thấy nhẹ nhõm, khỏe mạnh và nhiều năng lượng.",
        "Mọi kế hoạch đang ấp ủ đều về đích suôn sẻ hơn cả mong đợi.",
        "Luôn có gia đình và những người bạn thật lòng ở bên chia sẻ.",
      ]),
      message(
        "Lời nhắn đầu năm",
        "Cảm ơn cậu vì đã là một phần đáng quý trong năm vừa qua. Mong năm mới tụi mình vẫn giữ liên lạc thật đều và có thêm nhiều kỷ niệm đẹp cùng nhau.",
      ),
      interact,
      ending("Chúc mừng năm mới an khang và thật nhiều nụ cười!"),
    ]),
  },
];
