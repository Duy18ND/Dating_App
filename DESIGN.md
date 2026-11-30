---
name: Thư Nhỏ
description: Bàn viết thư tay trên web, giấy ấm, mực nâu, dấu sáp đỏ.
colors:
  seal-red: "#8E2424"
  kraft: "#C8A882"
  washi: "#F9F6F1"
  card-white: "#FFFFFF"
  ink: "#2B2623"
  faded-ink: "#6F665E"
  focus-brown: "#8F6E43"
  paper-shade: "#EFECE6"
  cream-wash: "#F1E9DD"
  paper-edge: "#E8E1D9"
  error-red: "#B42318"
typography:
  display:
    fontFamily: "Playfair Display, serif"
    fontSize: "2.25rem"
    lineHeight: 1.25
  title:
    fontFamily: "Be Vietnam Pro, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
  body:
    fontFamily: "Be Vietnam Pro, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
  label:
    fontFamily: "Be Vietnam Pro, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "14px"
  2xl: "16px"
  full: "9999px"
components:
  button-primary:
    backgroundColor: "{colors.seal-red}"
    textColor: "{colors.card-white}"
    rounded: "{rounded.lg}"
    height: "32px"
    padding: "0 10px"
  button-outline:
    backgroundColor: "{colors.washi}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    height: "32px"
  input:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  choice-selected:
    backgroundColor: "{colors.cream-wash}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "6px 12px"
  card:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.2xl}"
    padding: "20px"
---

# Design System: Thư Nhỏ

Ghi lại giao diện **đúng như code ngày 30/11/2026**, đọc từ mã nguồn, chưa đối chiếu ảnh chụp màn hình. Nguồn token: `src/app/globals.css`.

## Overview

**Creative North Star: "Bàn viết thư tay"**

Giao diện giống mặt bàn đang làm thư: nền giấy ngà, tờ thiệp trắng đặt trên đó, mực nâu đậm, nâu giấy Kraft và một con dấu sáp đỏ. Cảm giác ấm và mộc. Các chi tiết dễ thương (tim bay, phong bì nhấp nhô, thẻ nghiêng nhẹ) là điểm nhấn.

Có ba lớp giao diện với mức biểu đạt khác nhau:

- **Công cụ** (trình soạn, Thiệp của tôi): gọn, chữ nhỏ, ít trang trí.
- **Cửa vào** (trang chủ, đăng nhập): có tiêu đề serif, phong bì và tim bay.
- **Trang người nhận** (`/l/[slug]`): đổi toàn bộ màu, phông và hiệu ứng theo phong cách người tạo chọn.

**Key Characteristics:**

- Nền ngà ấm, bề mặt trắng, viền mảnh.
- Đỏ dấu sáp dành cho hành động chính và dấu ấn thương hiệu.
- Be Vietnam Pro cho giao diện; serif và chữ viết tay cho cảm xúc.
- Chuyển động ngắn, tắt được theo cài đặt giảm chuyển động.

## Colors

Bảng màu lấy từ vật liệu làm thư: giấy, mực, sáp, Kraft.

### Primary

- **Đỏ dấu sáp** (`seal-red`): nút chính, link, tiêu đề thương hiệu, trạng thái đang chọn, con dấu mở thư. Phủ trọn cột trái trang đăng nhập trên PC.

### Secondary

- **Nâu giấy Kraft** (`kraft`): nút phụ, gợi ý chất liệu phong bì.

### Neutral

- **Ngà Washi** (`washi`): nền trang.
- **Trắng thẻ** (`card-white`): thẻ, panel, ô nhập.
- **Mực nâu** (`ink`): chữ chính.
- **Mực phai** (`faded-ink`): chữ phụ, nhãn, chú thích.
- **Giấy sẫm** (`paper-shade`): nền vùng canvas và trạng thái muted.
- **Kem nhạt** (`cream-wash`): hover và lựa chọn đang chọn.
- **Mép giấy** (`paper-edge`): viền và đường chia.
- **Nâu viền focus** (`focus-brown`): token `--ring`, dùng cho viền focus và vòng đánh dấu mục đang chọn. Đạt ít nhất 3:1 trên các nền trung tính khi dùng đủ độ đậm.
- **Đỏ báo lỗi** (`error-red`): lỗi và hành động xóa. Không dùng thay đỏ dấu sáp.

### Named Rules

**Luật Dấu Sáp.** Đỏ dấu sáp đánh dấu thứ người dùng cần bấm hoặc thứ thuộc thương hiệu.

**Luật Hai Thế Giới.** Token ở file này là của khung web. Màu trang người nhận lấy từ `WEB_THEME_REGISTRY` trong `src/lib/web-styles.ts` (Thư tay ấm áp, Đêm sao, Pastel ngọt ngào, Doodle vui nhộn). Màu mực, sáp, QR, sticker trong trình soạn là lựa chọn nội dung của người dùng, không phải token giao diện.

## Typography

**Display Font:** Playfair Display (serif)
**Body Font:** Be Vietnam Pro (sans-serif)

**Character:** Be Vietnam Pro hiện rõ dấu tiếng Việt ở cỡ nhỏ. Playfair Display tạo giọng lá thư ở những chỗ cần cảm xúc.

### Hierarchy

- **Display** (`display`, 3rem từ breakpoint `sm`): tiêu đề trang chủ; Playfair cũng dùng cho tên thương hiệu và câu dẫn trang đăng nhập.
- **Title** (`title`): tiêu đề mục. Tiêu đề thẻ và nhóm công cụ nhỏ hơn, cùng độ đậm 600.
- **Body** (`body`): cỡ dùng nhiều trong công cụ. Đoạn dẫn trang chủ dùng 1.125rem.
- **Label** (`label`): nhãn trường và chú thích, màu `faded-ink`. Code còn dùng 10px và 11px ở một số chỗ.

12 phông tiếng Việt (khai báo trong `src/lib/fonts.ts`) phục vụ nội dung thiệp và trang web. Chỉ Be Vietnam Pro được tải trước; phông khác tải khi dùng.

### Named Rules

**Luật Đủ Dấu.** Phông mới phải có subset `vietnamese`.

**Luật Phông Giao Diện.** Nút, nhãn và ô nhập dùng Be Vietnam Pro.

## Layout

- Thiết kế cho điện thoại trước, mở rộng chủ yếu ở `sm`; `md` và `lg` dùng ít hơn. Trình soạn tách PC và điện thoại tại 768px.
- Trang chủ: hero giữa, rộng tối đa 48rem; các mục sau tối đa 72rem. Lưới mẫu 1 → 2 → 4 cột; ba bước 1 → 3 cột. Lề ngang 16px.
- Đăng nhập: một cột trên điện thoại; hai cột tỷ lệ 5:6 từ `lg`, form rộng tối đa 24rem.
- Trình soạn trên điện thoại: thanh công cụ dưới và bảng trượt (bottom sheet).
- Trang người nhận: một cột trên điện thoại, cột giữa trên PC; tránh tai thỏ và thanh trình duyệt.
- Mặt thiệp là canvas cố định 1760 x 1240, chỉ phóng hoặc thu cả khung.
- Khoảng cách theo thang mặc định của Tailwind (bội số 4px).

## Elevation & Depth

Phân lớp chủ yếu bằng màu nền và viền `paper-edge`. Bóng đổ nhẹ ở thẻ đăng nhập; mạnh hơn ở lớp nổi và vật thể mô phỏng giấy.

### Shadow Vocabulary

- **Thẻ nhấc lên** (`box-shadow: 0 14px 28px rgba(142, 36, 36, 0.12)`): lớp `.lift` khi rê chuột, chỉ trên thiết bị có hover.
- **Bảng trượt** (`box-shadow: 0 -8px 24px rgba(0,0,0,0.12)`): bảng mở từ đáy màn hình.
- **Bóng theo phong cách:** trang người nhận có bóng riêng; Doodle dùng bóng cứng lệch `4px 4px 0`.

### Named Rules

**Luật Giấy Nằm Yên.** Thẻ ở trang chủ phẳng khi đứng yên và chỉ nhấc lên khi tương tác.

## Shapes

Góc bo mềm. `--radius` gốc là 10px (`lg`).

- `md`: ô nhập và nút lựa chọn.
- `lg`: nút.
- `xl`, `2xl`: thẻ và panel lớn.
- `full`: nút tròn, biểu tượng trong vòng tròn, nhãn dạng viên.

Hình lặp lại: phong bì, con dấu tròn, trái tim, thẻ nghiêng khoảng 1,2 độ khi rê chuột.

## Components

### Buttons

`src/components/ui/button.tsx`, dựng trên Base UI.

- **Shape:** góc `lg`, chữ 0.875rem đậm 500.
- **Variants:** default, outline, secondary, ghost, destructive (nền đỏ nhạt, chữ đỏ), link.
- **Sizes:** mặc định 32px; `sm` 28px; `lg` 36px. Một số nút tự đặt cao hơn (36–48px), ví dụ nút chính trang chủ 44px.
- **States:** hover nút chính còn 80% độ đậm; nhấn lún 1px; vô hiệu mờ 50%; focus có viền và vòng `ring`.

### Cards / Containers

Nền trắng, viền 1px, góc `2xl`, đệm 12–20px. Thẻ bấm được ở trang chủ dùng `.lift`; viền chuyển `seal-red` khi hover.

### Inputs / Fields

`src/components/editor/ui.tsx`: `Field`, `inputClass`, `Toggle`, `Slider`, `Choice`.

- Ô nhập rộng đủ khung, góc `md`, viền 1px; focus có vòng 2px màu `ring`.
- `Choice` đang chọn: viền `seal-red`, nền `cream-wash`, chữ đậm 500, có `aria-pressed`.
- Checkbox và thanh trượt dùng điều khiển gốc với `accent-color` đỏ dấu sáp.

### Navigation

Trang chủ: một hàng gồm logo, tên bằng Playfair màu đỏ và nút tài khoản; không có nền riêng. Điện thoại ẩn nút đăng xuất.

### Signature: phong bì và dấu sáp

`BrandMark`, `CuteEnvelope`, `FloatingHearts`. Con dấu sáp là nút mở thư ở trang người nhận (phong cách có thể đổi sang kéo nơ hoặc nhấn giữ tim).

### Motion

- Easing chính: `cubic-bezier(0.22, 1, 0.36, 1)`.
- Hover 160–220ms; pop 320ms; hiện vào 520ms.
- Vòng lặp trang trí: float, twinkle, beat, blink.
- `.anim-reveal` chạy theo cuộn khi trình duyệt hỗ trợ; nơi khác hiện luôn.
- Khối `prefers-reduced-motion` trong `globals.css` tắt các lớp chuyển động dùng chung.

## Do's and Don'ts

### Do:

- **Do** dùng token trong `globals.css` cho khung web.
- **Do** để thiệp của người dùng nổi hơn khung công cụ.
- **Do** giữ đủ đường giảm chuyển động khi thêm hiệu ứng.
- **Do** kiểm tra ở 360px trước.
- **Do** thêm phong cách mới qua `WEB_THEME_REGISTRY`.

### Don't:

- **Don't** để hiệu ứng che nút hoặc cản việc đọc.
- **Don't** dùng màu phong cách trang người nhận cho khung công cụ.
- **Don't** in chữ hướng dẫn lên bản in.
- **Don't** bóp méo ảnh, chữ, sticker hoặc QR khi đổi cỡ.
- **Don't** chạy quá một lớp hạt cùng lúc.

## Điểm chưa nhất quán (chờ duyệt, chưa sửa)

Mục này ghi khoảng cách giữa code và chuẩn mong muốn; không phải quy tắc để làm theo.

1. **Quầng focus mờ.** Nút dùng chung có thêm quầng `ring` 50% độ đậm; viền 1px đủ đậm mới là phần chỉ báo rõ.
2. **Màu chữ phụ cũ trong thiệp.** Mẫu thiệp và vùng dòng kẻ vẫn dùng `#7A7067`; đây là nội dung thiệp, không phải token giao diện.
3. **Nút thấp.** Cỡ nút 28–32px khó chạm trên điện thoại; nhiều chỗ phải tự ghi đè chiều cao.
4. **Chữ rất nhỏ.** Còn dùng 10px và 11px.
5. **Màu viết cứng.** `PreviewSandbox.tsx` lặp `#8E2424`, `#2B2623` và dùng `#6E635A`, `#E6DACB` ngoài token. `AuthForm.tsx` có màu xanh thành công `#2F6B3C` chưa thành token.
6. **Lệch SRS.** SRS ghi panel không đổ bóng nặng, nhưng code có nhiều mức bóng tới `shadow-2xl`; chưa xét từng chỗ.
