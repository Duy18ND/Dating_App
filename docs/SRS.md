> **SRS v2.0 — nguồn chuẩn hiện hành** (cập nhật 05/12/2026). File Word đồng bộ tương ứng là `docs/SRS_Phygital_Letter_Studio_V2.docx` và file theo dõi công việc là `docs/Base_Task_Backlog_Phygital_Letter.xlsx`.

# SOFTWARE REQUIREMENTS SPECIFICATION — VERSION 2.0
**Thư Nhỏ** (tên dự án: Phygital Letter Studio). Trình thiết kế bộ quà mini (phong bì C7 và tấm thiệp phẳng, in trọn trên 1 tờ A4 hai mặt) tự cắt dán tại nhà, kèm trang web cuộn dọc mở bằng mã QR.

| Thông tin | Chi tiết |
|---|---|
| Phiên bản | v2.0 — gộp lịch sử v1.1–v1.8, cập nhật theo code hiện hành trên nhánh `main` (bao gồm FR-18 → FR-21, gỡ Donate QR, nâng cấp Google OAuth, lưu nháp cục bộ, dùng thử không đăng nhập và thư viện 15 mẫu) |
| Ngày cập nhật | 05/12/2026 |
| Mô hình vận hành | Miễn phí hoàn toàn (đã gỡ bỏ mục Donate/QR ngân hàng ở phiên bản hiện tại) |
| Kênh ra mắt | Threads |
| Công nghệ | Next.js (App Router, bản có thay đổi lớn: đọc `node_modules/next/dist/docs/` trước khi code), TypeScript, Tailwind CSS, React-Konva, Zustand, Zod, jsPDF, Supabase (Auth + Postgres), Cloudflare R2 hoặc kho S3 tương thích |
| Nơi chạy | Cấu hình Cloudflare Workers (OpenNext, `wrangler.jsonc`) và CI/Cron GitHub Actions (`.github/workflows/cleanup.yml`) |

## 0. Lịch sử phiên bản (tóm tắt)

| Bản | Nội dung chính còn hiệu lực |
|---|---|
| v1.1 | 4 mẫu, ?to=, ảnh QR Donate tĩnh, nhạc bóc dấu sáp, 3 khối tương tác. |
| v1.2 | Tách bản in và trang web; trang web cuộn dọc (FR-10); ảnh thiệp và ảnh web có hạn mức riêng; upload 20 ảnh/giờ. |
| v1.3 | Cỡ mini: phong bì C7 114 x 81 mm, mặt thiệp 105 x 74 mm (canvas 1760 x 1240). Bỏ khổ cũ. |
| v1.4 | Người tạo bắt buộc đăng nhập; bỏ edit_token và /manage; thêm Thiệp của tôi. Người nhận không cần đăng nhập. |
| v1.6 | Làm bản web trước (Cửa 1); bộ phong cách & hiệu ứng (FR-15); hiển thị nhất quán PC và điện thoại (FR-16). |
| v1.7 | Bản in sạch, không chữ hướng dẫn trên giấy. Bỏ thiệp gập, thư gấp 3, trang viết tay (FR-11). |
| v1.8 | Đúng 1 tờ A4 in hai mặt; thiệp phẳng tự thiết kế cả hai mặt; QR chỉ ở mặt sau; mặt trước phong bì in 'Gửi [tên]'. (v1.9 tách 2 tờ đã thử rồi bỏ.) |
| sau v1.8 (theo code, 28–30/11) | Khung tự do (board) rồi gỡ khỏi trình soạn; bộ sáng tạo (12 khung ảnh, 12 nền giấy, phối màu 1 chạm, băng rôn, Photobooth, thẻ cào); khối Hồi âm; nhạc tự tải lên kèm cắt đoạn; cộng đồng trang chủ; slug 12 ký tự; giới hạn 5 thiệp đang hoạt động mỗi tài khoản; bỏ captcha Turnstile; sửa chữ và kéo thả trên điện thoại (bước đầu). |
| **v2.0** | Đặc tả lại theo code; thêm FR-17 (cộng đồng), FR-18 (soạn thiệp điện thoại), FR-19 (trình soạn web trực quan), FR-20 (hiệu ứng đợt 2), FR-21 (thư viện 12 mẫu). |
| cập nhật 01/12/2026 | Hoàn thiện 12 mẫu + hiệu ứng đợt 2; duyệt đánh giá & giới hạn lượt truy cập trang chủ; nâng cấp nút đăng nhập Google (`AuthForm.tsx`); tự động lưu bản nháp cục bộ (`localStorage`); gỡ bỏ hẳn tính năng Donate QR; dọn tài liệu dư thừa. |
| cập nhật 05/12/2026 | Trình soạn mở cho khách dùng thử, chỉ đăng nhập khi xuất bản; gợi ý 4 bước; thẻ đánh giá nhanh sau xuất bản; thêm 3 mẫu Noel & Tết (tổng 15). Sửa lỗi: giữ nháp đang điền dở, dời ngày mẫu đã qua, cảnh báo chữ mẫu trước khi xuất bản, giữ `next` khi đăng nhập hỏng, ảnh QR xem trước (`H6`), mẫu `holiday` thiếu phần tương tác (`T-84`), trang xem thử còn chữ trong ngoặc (`T-85`). |

## 1. Tổng quan & phạm vi

### 1.1. Mục đích
Một thiết kế cho ra hai thứ gắn với nhau: bộ thiệp giấy tự lắp nằm trọn trên một tờ A4 hai mặt, và trang web riêng mở từ mã QR trên thiệp (nhạc, ảnh, câu chuyện, phản hồi). Sửa trang web không phải in lại thiệp.

### 1.2. Người dùng
- **Người tạo:** người trẻ Việt Nam 18–28 tuổi, biết sản phẩm qua Threads; thiết kế trên PC hoặc điện thoại; soạn thử không cần tài khoản, đăng nhập khi xuất bản hoặc tải ảnh/nhạc riêng.
- **Người nhận:** quét QR hoặc mở link, thường trong trình duyệt nhúng (Threads, Messenger, Instagram, Zalo); không đăng nhập.
- **Dịp ưu tiên:** tỏ tình / kỷ niệm. Mời cưới, mời ăn / hẹn hò, sinh nhật / Giáng sinh dùng chung nền tảng.

### 1.3. Phạm vi

| Hạng mục | Hiện trạng trên web | Ghi chú / Còn lại | Ngoài phạm vi |
|---|---|---|---|
| Mẫu | 15 mẫu (tỏ tình, mời cưới, mời ăn: mỗi dịp 3; sinh nhật / lễ: 6, gồm 4 mẫu Noel & Tết), 4 phong cách web, 6 bộ phối màu 1 chạm, thư viện lọc dịp + `/xem-thu/[mau]` | Chờ QA kiểm trên thiết bị thật | Dịp mới cần đổi DB (Tết, họp lớp), Group Letter |
| Trình soạn thiệp | Canvas 2 mặt, chữ, ảnh, nền, sticker, vẽ tay, QR, đường gióng, Undo/Redo, zoom, danh sách lớp, lưu nháp cục bộ (`localStorage`) | Đã sửa lỗi `B11` (`de6c97e`); còn QA đầy đủ iOS/Android (`T-56`) | AI tách nền, chữ uốn cong/3D, font riêng |
| Trình soạn trang web | Bố cục 3 cột PC / sheet trượt mobile, bấm chọn trực tiếp trên bản xem trước, chế độ Sửa vs Bấm thử | QA bàn phím mobile trên máy thật | Nhiều người cùng sửa, sửa chữ trực tiếp trên preview |
| Trang người nhận | Mở thư (kể cả vuốt xé mép phong bì), cuộn 10 loại phần chính + hiển thị khung cũ, 4 khối tương tác, hiệu ứng đợt 1 & 2, chân trang nhắc hạn 60 ngày | QA chuyển động/âm thanh trên máy thật | Cuộn kiểu từng màn, ghi âm giọng nói |
| In | PDF 2 trang = 1 tờ A4 hai mặt, hướng dẫn in trước khi tải | Gate 2: in giấy 180–200 gsm đo 105 x 74 mm & quét QR thật | Mô phỏng gấp 3D, khổ khác |
| Tài khoản | Soạn thử không cần đăng nhập; email/tên đăng nhập + mật khẩu, nút Google OAuth, Thiệp của tôi, hết hạn 60 ngày | Gắn Client ID/Secret Google lên Supabase + CF Workers để chạy thật | Gói trả phí, dashboard thống kê |

## 2. Thiết kế giao diện & chuẩn in

### 2.1. Token giao diện
Nguồn chuẩn token là `src/app/globals.css`: nền `#F9F6F1`, bề mặt `#FFFFFF`, viền `#E8E1D9`, chính `#8E2424` (đỏ dấu sáp), phụ `#C8A882` (Kraft), chữ `#2B2623`, chữ phụ giao diện `#6F665E` (`#7A7067` chỉ còn trong nội dung mẫu thiệp), viền focus `#8F6E43`. Phông giao diện Be Vietnam Pro; 12 phông tiếng Việt cho nội dung (`src/lib/fonts.ts`), chỉ tải khi dùng. Màu trang người nhận lấy từ `WEB_THEME_REGISTRY`, không dùng token khung công cụ.

### 2.2. Bộ in mini (PRINT_CONFIG — `src/lib/print-config.ts`)
Cả bộ in trên **đúng 1 tờ A4 dọc, hai mặt** (PDF 2 trang, in đảo cạnh dài).

| Hạng mục | Thông số | Quy tắc |
|---|---|---|
| Mặt thiệp | 105 x 74 mm = canvas logic **1760 x 1240 px** (~16,76 px/mm) | Chỉ lưu tọa độ logic. Kích thước in chỉ lấy từ PRINT_CONFIG. |
| Hai mặt thiệp | `faces.front` (mặt trước) và `faces.inside` (mặt sau + QR), đều tự thiết kế và đều in | QR chỉ ở mặt sau, tối đa 1 mã. |
| Vị trí thiệp | x = 52,5, y = 207..281 mm; trang 2 đối xứng qua trục giữa | 4 dấu cắt góc chỉ ở trang 1; dấu cắt kết thúc ở y = 289 mm. |
| Phong bì C7 | Thành phẩm 114 x 81; trải phẳng liền mảnh 144 x 188 mm tại x = 33, y = 8..196. Tai bên 15, nắp đáy 62, nắp trên 45 (gồm tai cài 22 x 10), vát 8 | Khe cài 26 mm cách nếp gấp đáy 45 mm. Vùng dán chỉ gạch chéo mờ + biểu tượng giọt keo. Nắp trên in chữ lồng + một câu, xoay 180°. Thân in `envelope.frontText`. |
| Tràn màu | 2 mm ngoài mọi đường cắt có màu/ảnh | Dấu cắt nằm ngoài vùng tràn. |
| Lề an toàn | 84 px (5 mm) | Khung nét đứt chỉ có trên trình soạn, không in. |
| Mã QR | Mặc định 280 px (~16,7 mm), tối thiểu 252 px (~15 mm), vuông | Nền sáng quiet zone; đặt nhanh 4 góc. |
| Cỡ chữ tối thiểu | 48 px (~2,9 mm) | Kiểm tra bằng Zod. |
| Xuất PDF | pixelRatio 2 | Ảnh chụp Stage đã ẩn Transformer và khung lề, nhúng vào jsPDF. Chữ trên phong bì cũng nhúng dạng ảnh. **Không** dùng `pdf.text()` cho các chữ này. Chỉ nét cắt, gấp, dấu cắt và biểu tượng kéo vẽ vector. |
| Bản in sạch | Không chữ hướng dẫn trên giấy | Hướng dẫn mua giấy, keo, dụng cụ, in và lắp ráp chỉ có trên web. |
| Giấy | 180–200 gsm cho cả tờ; 70–80 gsm để in nháp | Một màu phong bì (`web_config.envelopeColor`) cho web và bản in; công tắc ẩn nền khi in. |

### 2.3. Trình soạn trên PC và điện thoại (hiện trạng)

| Hạng mục | PC (>= 768 px) | Điện thoại (< 768 px) |
|---|---|---|
| Khung chính | Hai tab lớn **Bản in** / **Trang web**. Bản in có 4 màn: Mặt trước, Mặt sau + QR, Phong bì, Xem cả bộ. | Cùng cấu trúc. |
| Công cụ canvas | Cột trái: Mẫu, Chữ, Ảnh, Nền, Sticker, Vẽ tay, Mã QR (mặt trước ẩn Vẽ tay). Bảng thuộc tính rộng 320 px. Thanh thao tác phía trên canvas. | Thanh dưới (cùng các công cụ) + bảng trượt cao 45dvh. Thanh nổi khi chọn phần tử (Sửa chữ, thuộc tính, căn giữa, lớp, khóa, nhân bản, xóa). |
| Thao tác canvas | Kéo chuột, đường gióng (giữ Ctrl để bỏ), Ctrl+Z/Y, Ctrl+D, Delete, mũi tên (Shift = 10 px), Enter để sửa chữ, Esc. | 1 ngón kéo; 2 ngón co giãn/xoay phần tử đang chọn; `touch-action: none` trên canvas. Sửa chữ mở ô nhập ở đầu màn hình (FR-18). |
| Tab Trang web | Cột ô nhập 384 px (Nội dung / Phong cách / Nhạc nền) + xem trước iframe (Điện thoại 390 x 780 / PC 1366 x 800). | Chuyển qua lại **Soạn** / **Xem trước**. |
| Xuất bản | Hộp thoại: link + ảnh QR xem trước + nút `Tải mã QR (PNG)` + `Tải PDF bộ in` (kèm hướng dẫn in). Còn chữ mẫu thì hỏi lại trước; khách chưa đăng nhập được mời đăng nhập. | Xếp một cột. |

## 3. Yêu cầu chức năng

### FR-01 — Mẫu thư theo dịp
4 mẫu trong `src/lib/templates.ts`, mỗi mẫu gồm 2 mặt thiệp, chữ phong bì, màu phong bì và dấu sáp, khối tương tác, phong cách web mặc định và danh sách phần web:

| Mẫu (template_type) | Khối tương tác bật sẵn | Phong cách mặc định |
|---|---|---|
| Tỏ tình / Kỷ niệm (`confession`) | Đồng ý (né nút), Hồi âm | warm_letter |
| Mời cưới / Đính hôn (`wedding`) | RSVP + Maps, Hồi âm | warm_letter |
| Mời ăn / Hẹn hò (`dinner`) | Poll, Đồng ý (né nút), Hồi âm | doodle |
| Sinh nhật / Giáng sinh (`holiday`) | Đồng ý, Hồi âm | pastel |

Phần web mặc định lấy từ `src/lib/web-defaults.json`. Trong trình soạn, 4 mẫu mặc định được điền sẵn nội dung tự nhiên (không có `[...]`) cho Mở đầu, Lời kết và tùy mẫu thêm Lời bày tỏ, Điều mình thích, Con số; mẫu khác dùng đúng các phần khai trong thư viện. Trang `/xem-thu/[mau]` dùng bản có đủ nội dung mẫu, viết thành câu hoàn chỉnh và không còn chữ giữ chỗ trên trang web lẫn khối tương tác (`T-85`, có test cho cả thư viện).

**Ngày mẫu** (`src/lib/sample-dates.ts`) được dời khi dựng thư mới, ảnh mẫu và bản xem thử: mời ăn giữ ngày mẫu nếu còn >= 2 ngày, không thì lấy thứ Bảy đầu tiên sau 3 ngày; mời cưới giữ 10/01/2027 nếu còn >= 14 ngày, không thì lấy Chủ nhật đầu tiên sau 60 ngày (đổi cùng lúc đếm ngược, RSVP, chữ in); Tết đếm tới mùng 1 kế tiếp theo giờ Việt Nam (bảng đến 2035).

Mẫu nào bật khối tương tác thì danh sách phần web phải có `interact` đang bật (`T-84`, có test cho cả thư viện). Thư và bản nháp đã tạo từ mẫu `holiday` trước khi sửa không tự đổi: chủ thư thêm phần `Câu hỏi & Tương tác` ở mục `Thêm mục khác`. Chọn mẫu tạo bản sao độc lập. Đổi mẫu khi đang có thay đổi chưa lưu phải hỏi xác nhận; thư đã xuất bản không đổi được mẫu. Mở rộng: FR-21 (đã có 15 mẫu).

### FR-02 — Trình soạn canvas
- Chọn, kéo, đổi cỡ, xoay, nhân bản, khóa, đổi lớp; Undo/Redo theo store Zustand (các lần gõ liên tiếp cùng trường gộp một bước). Đường gióng kiểu Canva (`src/lib/editor/snap.ts`) và nút căn giữa.
- Chữ: 12 phông, cỡ 48–240 px trong bảng (Zod nhận tới 600), màu, căn lề, độ rộng khung. Ô nhập là `textarea` thật để bộ gõ Telex/VNI chạy đúng.
- Ảnh: tối đa **4 ảnh** cho cả hai mặt (tính cả ảnh nền). Nén ở trình duyệt về WebP, cạnh dài <= 1200 px, <= 200 KB. 12 khung (`none, polaroid, stamp, rounded, circle, cloud, heart, arch, star, scallop, tape, film`), 3 bộ lọc, viền 0–48 px tùy màu, điểm giữ khi cắt (focus).
- Tối đa 300 phần tử cho hai mặt; id không trùng.

### FR-03 — Nền & hàng rào an toàn
- 12 nền giấy có sẵn (`kraft, cream, grid, plaid, dots, stripes, blush, sage, sky, parchment, hearts, midnight`), màu trơn, hoặc ảnh (phủ màu 0–0,8, mặc định 0,35; làm mờ 0–10).
- Công tắc **Chọn 1 lần cho cả bộ**: đổi nền áp cho hai mặt thiệp và phong bì.
- **6 bộ phối màu 1 chạm** (`src/lib/theme-sync.ts`): đổi cùng lúc nền hai mặt thiệp, màu phong bì, dấu sáp, phong cách web và màu nhấn.
- QR luôn nằm trên nền sáng có lề; công tắc ẩn nền khi in.

### FR-04 — Icon & sticker
Kho icon SVG đổi màu (`src/lib/icons.ts`) và 25 sticker meme WebP trong `public/stickers/memes/`. Sticker chỉ nhận đường dẫn trong kho (Zod chặn đường dẫn khác).

### FR-05 — Ghi tay
Vùng viết bút thật: khối dòng kẻ / chấm bi (`lined_area`). Bút vẽ tay: chuột, cảm ứng, stylus; độ dày 2–8; lưu dạng mảng điểm. Tab Vẽ tay ẩn ở mặt trước.

### FR-06 — Nhạc nền & khối tương tác
- **Nhạc có sẵn:** 8 bài theo 4 gu (`src/lib/audio-tracks.ts`), file nằm trong repo `public/audio/<id>.wav`. Chọn giây bắt đầu (0–600), âm lượng mặc định 0,4. Không đổi `id` bài sau khi có thư xuất bản.
- **Nhạc tự tải lên** (có trong code, xem C-04): `/api/upload/audio` nhận MP3, M4A, OGG, WAV, WebM, kiểm tra chữ ký file, <= 5 MB. File lớn hơn (tới 30 MB) được cắt ngay trên trình duyệt, đoạn cắt tối đa 110 giây, rồi tải lên. URL nhạc được gắn với thư như ảnh.
- **Phát nhạc:** gọi `play()` ngay trong thao tác chạm mở thư (iOS); nút đĩa nhạc bật/tắt.
- **4 khối:** (1) Đồng ý: câu hỏi <= 200, hai nút <= 40 ký tự, tùy chọn nút Từ chối né tay; (2) RSVP + Maps: ngày giờ, địa điểm, link bản đồ http(s), số khách 1–20; (3) Poll: 2–4 lựa chọn khác nhau, <= 120 ký tự; (4) **Hồi âm**: lời mời <= 200, gợi ý <= 160, tối đa 6 cảm xúc nhanh <= 60 ký tự; người nhận chọn cảm xúc hoặc viết lời (<= 1000). Hồi âm lưu vào `responses` với `action_type = 'accept'`, `status = 'reply'` để không phải đổi ràng buộc DB.

### FR-07 — Xuất bản, QR động & PDF
- Trước khi xuất bản hoặc lưu, nếu còn chữ giữ chỗ của mẫu (`[...]`, `(điền ...)`, `(Tên địa điểm)`, `Tên cô dâu`, `Tên chú rể`, `— Tên của bạn`) trên thiệp, phong bì, khối hoặc phần web đang bật thì liệt kê và cho chọn `Quay lại sửa` hoặc `Vẫn xuất bản` (`src/lib/placeholders.ts`). Đây là cảnh báo, không chặn.
- Hộp thoại sau xuất bản và trang chi tiết thiệp hiện ảnh mã QR xem trước để quét thử.
- Slug **12 ký tự** ngẫu nhiên `[0-9a-z]`, đường dẫn `/l/[slug]`. Sửa thiệp không đổi slug.
- Bấm tải PDF hiện hộp thoại hướng dẫn in (cài đặt máy in, cách đo lại thiệp, bảng kích thước từ PRINT_CONFIG). PDF đặt `PrintScaling=None`, `Duplex=DuplexFlipLongEdge`.
- PDF 2 trang: trang 1 phong bì + mặt trước thiệp; trang 2 mặt sau thiệp. Luôn vẽ lại từ thiết kế đang lưu.

### FR-08 — Trang người nhận `/l/[slug]` và `?to=`
- `?to=` được decode, đổi gạch ngang thành khoảng trắng, tối đa 50 ký tự, hiển thị dạng văn bản thuần.
- Mở thư (cách mở theo FR-15) → bật nhạc → trang web cuộn (FR-10). Thư chưa có `sections` hiển thị hai mặt thiệp (chạm để phóng to) + các khối + dòng credit.
- `view_count` chỉ tăng khi mở thư, không tăng trong `GET`, bỏ qua chủ thiệp; giới hạn 10 lần/giờ mỗi IP mỗi thư.

### FR-09 — Chia sẻ (đã gỡ ủng hộ QR)
- Ô 'Tên người nhận riêng' tạo và sao chép link `?to=`. Sau xuất bản dẫn tới trang chi tiết trong Thiệp của tôi.
- Mục **Ủng hộ QR** (`DonatePanel.tsx`, `public/donate-qr-bank.webp`, `NEXT_PUBLIC_DONATE_*`) đã được gỡ bỏ hoàn toàn khỏi sản phẩm theo cập nhật ngày 01/12/2026.

### FR-10 — Trang web cuộn dọc
Người nhận lướt qua các phần; mỗi phần hiện dần khi cuộn tới; phần bật nhưng trống tự ẩn. Tối đa 16 phần; mỗi loại một lần, riêng Khung tự do tối đa 3.

| Phần | type | Nội dung & giới hạn |
|---|---|---|
| Mở đầu | hero | Ảnh bìa (tùy chọn), 'Gửi [tên]', câu dẫn <= 200 |
| Ngày đầu tiên | first_day | 1 ảnh (tùy chọn), ngày, đoạn <= 500 |
| Kỷ niệm | memories | Tiêu đề <= 100; tối đa 8 mục: ảnh, ngày, chú thích <= 200 |
| Dải ảnh Photobooth | photobooth | Tối đa 8 ảnh; kiểu `strip / grid2x2 / film / polaroid`; chuyển động `none / print_slide / flash_snap / film_scroll / polaroid_drop`; màu dải; chú thích <= 200; ngày |
| Thẻ cào bí mật | scratch | Dòng gợi ý <= 100, lời bí mật <= 500, màu nhũ; có nút mở thay cho cào |
| Điều mình thích ở bạn | reasons | Tối đa 8 câu x 200 |
| Con số | counter | Ngày mốc + nhãn <= 80; đếm ngày đã qua hoặc đếm ngược theo ngày trên máy người xem |
| Lời bày tỏ | message | Tiêu đề <= 100, thân <= 5000 |
| Câu hỏi & Tương tác | interact | Các khối FR-06 đang bật |
| Lời kết | ending | Câu kết <= 200, chữ ký <= 60 (trống thì 'Từ [người gửi]') |
| Khung tự do | board | Dữ liệu và hiển thị còn hỗ trợ (3 cỡ cao 880/1240/2200, tối đa 60 phần tử, không QR). **Trình soạn không còn tạo hay thiết kế khung mới**, chỉ xóa khung cũ. Xem C-02 |

- Ảnh web: tối đa **12 ảnh** cho toàn trang (hero, first_day, memories, photobooth, ảnh và nền trong khung tự do cũ), tách khỏi 4 ảnh thiệp. Mọi URL phải được gom trong `collectWebImageUrls`, nếu không cron sẽ xóa.
- Ảnh web có `fit`, `focus`, `size` (40–100%), `zoom` (1–3), `frame` (12 khung). Chữ web có `style.textScale`.
- Lời kết trên trang cuộn đã có dòng credit nhỏ (`Tạo bằng Thư Nhỏ · Làm một lá thư miễn phí`), nhắc quay màn hình và ngày tự xóa sau 60 ngày (`Thư sẽ tự xóa sau ngày ...`, ẩn trên `/xem-thu`); không đưa lại nút 'Xem lại tấm thiệp'.
- Chữ người dùng nhập luôn là văn bản thuần; nội dung các phần có sẵn là chữ thật, đọc được bằng trình đọc màn hình.

### FR-11 — Thư gấp 3 & trang viết tay — ĐÃ BỎ (v1.7)
`canvas_data.letter`, `canvas_data.writingPage`, `LetterPanel.tsx`, `render-letter.ts`, `renderCardBack` vẫn nằm trong code/dữ liệu nhưng không in, không hiển thị. Chỉ xóa khi chủ dự án yêu cầu.

### FR-12 — Trang trí phong bì
Chữ lồng <= 12 ký tự, một câu <= 80 ký tự, phông; in trên nắp trên. Mặt trước phong bì: `envelope.frontText` <= 60; không đặt hoặc 'Gửi' thì tự thêm tên người nhận; rỗng thì để trơn. Màu giấy là `web_config.envelopeColor`. Xem trước hai mặt phong bì. Không kéo thả.

### FR-13 — Xem trước cả bộ
Hiện hai trang sẽ in bằng **cùng hàm** xuất PDF; nút **Tải PDF thử** trước khi xuất bản (QR mở `/xem-thu/[mau]`, có cảnh báo không dùng bản thử để tặng).

### FR-14 — Tài khoản & Thiệp của tôi
- Bắt buộc đăng nhập: `/thiep-cua-toi`, `/doi-mat-khau`, mọi API tạo/sửa/xóa/tải lên/xem phản hồi. `/editor` mở cho khách soạn thử: dùng được chữ, mẫu, sticker, nền, nhạc có sẵn; tải ảnh/nhạc riêng và xuất bản thì phải đăng nhập. Bấm Xuất bản khi chưa đăng nhập: lưu nháp, mời đăng nhập, quay lại `/editor?...&tiep-tuc=1` và tự khôi phục nháp. Không cần: trang chủ, `/l/[slug]`, gửi phản hồi, ghi lượt mở, đăng nhập, chính sách riêng tư. Chuyển hướng sau đăng nhập chỉ nhận đường dẫn nội bộ; hủy Google hoặc link hỏng vẫn giữ `next`.
- Đăng nhập: tên đăng nhập 3–32 ký tự (ánh xạ nội bộ sang `@user.phygital.invalid`, cần tắt Confirm email) hoặc email + mật khẩu >= 8 ký tự; quên mật khẩu cho email thật; Google OAuth (nút Google SVG 4 màu có trạng thái đang chuyển trang; cần điền Client ID/Secret trên Supabase). Trình duyệt nhúng: tắt nút Google, hướng dẫn mở bằng Chrome/Safari. Phiên lưu qua cookie `@supabase/ssr` (`src/proxy.ts`). **Không dùng captcha**.
- Lưu nháp cục bộ (`src/lib/editor/local-draft.ts`): trong `/editor`, trình soạn tự động lưu bản nháp vào `localStorage` (debounce 800 ms + `pagehide`/`visibilitychange`, tách theo `new:<template>` và `edit:<id>`, TTL 14 ngày), giữ cả nháp có khối tương tác đang điền dở (luật điền đủ chỉ kiểm khi xuất bản), hiện nhãn `Đã lưu nháp` và thanh `Khôi phục / Bỏ qua` khi tải lại trang; tự xóa khi Xuất bản / Lưu thay đổi.
- **Mỗi tài khoản tối đa 5 thiệp đang hoạt động** (chưa hết hạn). Tạo thiệp thứ 6 trả 409 kèm hướng dẫn xóa bớt hoặc sửa thiệp cũ.
- Thiệp của tôi: danh sách mới nhất trước; tên, ảnh mặt trước, ngày tạo, ngày hết hạn, lượt mở, số phản hồi; Sửa, Xem thử, QR (PNG), Tải PDF, chia sẻ ?to=, Xóa (xác nhận). Còn <= 7 ngày thì cảnh báo và gợi ý quay màn hình. Chi tiết `/thiep-cua-toi/[id]` có phản hồi và hồi âm.
- Xóa tài khoản xóa mọi thiệp và phản hồi; ảnh do cron dọn. Server xác minh phiên với Supabase; thiệp không tồn tại và thiệp người khác cùng trả 404; API thay đổi dữ liệu kiểm tra Origin.

### FR-15 — Phong cách & hiệu ứng trang web (đợt 1, đã có)
Chọn một phong cách là đủ bộ màu, phông, nền, khung ảnh, hiệu ứng; chọn phong cách mới xóa mọi tùy chỉnh riêng. Nút Ngẫu nhiên. Chọn phong cách **không** đổi màu phong bì (đổi cả bộ dùng phối màu 1 chạm ở FR-03).

| Mục | Giá trị (đợt 1) |
|---|---|
| Phong cách (theme) | warm_letter 'Thư tay ấm áp', starry_night 'Đêm sao', pastel 'Pastel ngọt ngào', doodle 'Doodle vui nhộn' |
| Mở thư (open) | wax_seal Bóc dấu sáp, ribbon Kéo nơ, hold_heart Nhấn giữ tim |
| Chữ xuất hiện (textReveal) | slide, typewriter, lines |
| Ảnh (photo) | polaroid, flip, drop |
| Hạt nền (particle) | none, hearts, stars, petals |
| Con số (counter) | count_up, flip_calendar |
| Khi bấm Đồng ý (celebrate) | confetti, fireworks, heart_rain |
| Băng rôn đầu trang (garland) | none (mặc định), bunting, lights, hearts |
| Độ sôi động (intensity) | light, medium (mặc định), rich |
| Màu & chữ | Màu nhấn phải đạt tương phản >= 3:1 với nền thẻ (không đạt thì dùng màu mặc định); phông tiêu đề; cỡ chữ 85–135% |

Số hạt hiện tại (`ParticleLayer.tsx`), điện thoại < 768 px / PC: light 8 / 14, medium 14 / 24, rich 22 / 38. Một lớp hạt, `pointer-events: none`, dừng khi tab ẩn, tắt khi `prefers-reduced-motion`. Thư không có `style` dùng warm_letter. Hàm Ngẫu nhiên hiện chưa chọn băng rôn.

### FR-16 — Hiển thị nhất quán PC & điện thoại
Mặt thiệp là khung cố định 1760 x 1240, chỉ phóng/thu cả khung; mọi thành phần trừ vùng dòng kẻ giữ tỷ lệ; ảnh cắt theo điểm giữ, không kéo giãn. Trang web tự xếp lại: một cột trên điện thoại, cột giữa trên PC; tránh tai thỏ (safe-area, dvh). Nghiệm thu ở 360, 390, 768, 1366, 1920 px, iPhone Safari và Android Chrome thật.

### FR-17 — Cộng đồng trên trang chủ (đã hoàn thiện theo C-06)
- Đếm lượt truy cập trang chủ (`POST /api/community/visit`, bảng `site_metrics`, giới hạn 3 lần/IP/giờ).
- Đánh giá công khai không cần đăng nhập: tên <= 60, 1–5 sao, nhận xét 3–400 ký tự; 5 lần/giờ mỗi IP; mặc định chờ duyệt (`approved = false` trong `0005_review_moderation.sql`, hiện thông báo *"Đánh giá sẽ hiện sau khi được duyệt"*), chỉ hiển thị tối đa 24 đánh giá đã duyệt mới nhất.
- Sau khi xuất bản, hộp thoại có thẻ đánh giá nhanh gửi vào cùng hàng chờ duyệt.
- Số liệu chỉ lấy từ dữ liệu thật; không tự đặt lời chứng thực.

### FR-18 — Soạn thiệp trên điện thoại: sửa chữ và kéo thả (đã sửa B11, chờ QA máy thật đầy đủ)
**Hiện trạng:** đã triển khai hộp sửa chữ đầu màn hình dùng `flushSync` (mở từ chạm đúp, Sửa chữ, Sửa nội dung, Thêm chữ) với `aria-modal`, `Esc` và trả focus; vùng chạm 44 x 44 px (`hit-area.ts`), ngưỡng kéo chống lệch khi chạm chọn, nút dịch chuyển (`NudgePad.tsx`), phóng to khung nhìn tới 200%, và danh sách `Các lớp` (`LayersDialog.tsx`). Lỗi **`B11`** trên `360 x 640` (chọn chữ rồi bấm tab `Chữ` bị bỏ chọn) đã được sửa ở commit `de6c97e` và xác nhận trên điện thoại thật. Chưa hoàn tất QA bàn phím Telex iOS & nút Back Android trên máy thật (`T-56`).

Ở 360 px, khung thiệp hiển thị chỉ khoảng 0,19 lần kích thước logic ((360 − 24) / 1760), nên chữ cỡ tối thiểu 48 px hiện cao khoảng 9 px: đó là lý do chính khiến chạm và kéo khó.

**User stories**
- US-18.1: Là người tạo dùng điện thoại, tôi muốn chạm vào chữ trên thiệp và gõ ngay bằng bàn phím (kể cả Telex/VNI), để sửa lời nhắn mà không cần máy tính.
- US-18.2: Là người tạo dùng điện thoại, tôi muốn kéo một phần tử nhỏ đi đúng chỗ mà không chọn nhầm phần tử khác hay cuộn trang.
- US-18.3: Là người tạo dùng điện thoại, tôi muốn phóng to tấm thiệp để chỉnh chi tiết, rồi về lại vừa màn hình.
- US-18.4: Là người tạo dùng bàn phím hoặc trình đọc màn hình, tôi muốn chọn, di chuyển và sửa từng phần tử mà không phải kéo chuột.

**Tiêu chí nghiệm thu**
- AC-18.1 (mở bàn phím): Given điện thoại iPhone Safari hoặc Android Chrome ở 360 x 640, When chạm đúp vào chữ, hoặc chọn chữ rồi bấm 'Sửa chữ', hoặc bấm 'Sửa nội dung', hoặc bấm 'Thêm chữ', Then hộp nhập hiện ở đầu màn hình với nội dung hiện tại, con trỏ ở cuối, và bàn phím mở ngay trong cùng một lần chạm.
- AC-18.2 (dự phòng): Given trình duyệt từ chối tự mở bàn phím (ví dụ trình duyệt nhúng), When hộp nhập đã hiện, Then chạm một lần vào ô nhập sẽ mở bàn phím, và hộp nhập không bị bàn phím che.
- AC-18.3 (gõ tiếng Việt): Given hộp nhập đang mở, When gõ 'Tiếng Việt có dấu' bằng Telex và VNI trên bàn phím mặc định của iOS và Gboard, Then chữ trên canvas hiện đúng, không mất dấu, không nhảy con trỏ.
- AC-18.4 (đóng & hoàn tác): When bấm 'Xong' hoặc Esc hoặc nút quay lại của Android, Then hộp đóng, focus trở về phần tử đã mở nó, và cả phiên gõ là **một** bước Undo.
- AC-18.5 (vùng chạm): Given phần tử có kích thước hiển thị nhỏ hơn 44 x 44 px CSS, When chạm trong vùng 44 x 44 px quanh tâm của nó, Then phần tử được chọn. Phần tử nằm trên cùng được ưu tiên khi vùng chạm chồng nhau.
- AC-18.6 (kéo): Given một phần tử chưa khóa, When đặt ngón tay lên và kéo, Then phần tử đi theo ngón tay, trang không cuộn, và chạm rồi nhấc tay (không di chuyển quá ngưỡng) chỉ chọn, không làm dịch phần tử. Ngưỡng đặt trong code, chốt khi thử máy thật.
- AC-18.7 (dịch chuyển bằng nút): Given phần tử đang chọn, When bấm các nút mũi tên trên thanh nổi, Then phần tử dịch theo bước nhỏ; có lựa chọn bước lớn; các lần bấm liên tiếp gộp một bước Undo.
- AC-18.8 (phóng to khung nhìn): When bấm +/− hoặc 'Vừa màn hình', Then khung thiệp phóng/thu quanh phần tử đang chọn (hoặc tâm), kéo được để xem vùng khác; tọa độ lưu và bản PDF không thay đổi.
- AC-18.9 (danh sách lớp): When mở 'Các lớp', Then thấy danh sách phần tử của mặt đang sửa (loại + đoạn chữ đầu), chạm một dòng để chọn; dùng được bằng bàn phím và trình đọc màn hình đọc tên từng dòng.
- AC-18.10 (bảng thuộc tính): Given bảng thuộc tính đang mở trên 360 x 640, Then phần tử đang chọn vẫn thấy được ít nhất một phần.
- AC-18.11 (không hồi quy PC): Trên PC vẫn sửa chữ trực tiếp trên canvas như cũ; phím tắt không đổi.

**Ràng buộc:** mục 4.1. Không đổi dữ liệu: phóng to chỉ là trạng thái xem.

### FR-19 — Trình soạn trang web trực quan (đã code, chờ QA bàn phím máy thật)
**Hiện trạng:** đã có cầu nối hai chiều `preview-bridge.ts`, chế độ Sửa vs Bấm thử, khung giữ chỗ `'Chạm để thêm nội dung'`, bố cục 3 cột PC / nút `Các phần` ở 900 px / sheet trượt trên mobile có `Phần trước / Phần sau`, sửa lỗi vạch kéo cả hai phía, kiểm tra trạng thái tải/lỗi/Thử lại. Còn chờ QA mở bàn phím trên điện thoại thật (`AC-19.6`, `T-61`).

**User stories**
- US-19.1: Là người tạo trên PC, tôi muốn bấm vào một phần ngay trên bản xem trước để mở đúng ô sửa của phần đó.
- US-19.2: Là người tạo trên điện thoại, tôi muốn vừa xem trang vừa sửa phần mình chạm vào, không phải chuyển qua lại hai màn.
- US-19.3: Là người tạo, tôi muốn thấy chỗ của phần còn trống để biết bấm vào đâu mà điền.
- US-19.4: Là người tạo, tôi muốn thêm, ẩn, sắp xếp các phần một cách nhanh, kể cả không dùng chuột.
- US-19.5: Là người tạo dùng bàn phím hoặc trình đọc màn hình, tôi muốn làm được mọi việc trên mà không cần bấm vào iframe.

**Bố cục đích**
- **PC >= 1024 px:** trái là dàn trang (tên phần, bật/tắt, nắm để kéo, nút lên/xuống, 'Thêm phần'); giữa là xem trước (Điện thoại / PC); phải là bảng thuộc tính với ba tab: **Phần đang chọn** / **Phong cách** / **Nhạc nền**. Tab Phần đang chọn chỉ hiện ô nhập của một phần, không dùng gập mở.
- **768–1023 px:** xem trước + bảng thuộc tính; dàn trang mở bằng nút 'Các phần'.
- **Điện thoại < 768 px:** xem trước chiếm màn hình; chạm một phần mở bảng trượt chứa ô nhập của phần đó (nửa màn hình, kéo lên toàn màn hình); có nút 'Phần trước' / 'Phần sau'; nút 'Các phần' mở dàn trang; nút 'Phong cách', 'Nhạc'. Bỏ công tắc Soạn / Xem trước.

**Tiêu chí nghiệm thu**
- AC-19.1 (chọn từ xem trước): Given đang ở chế độ Sửa, When bấm hoặc chạm vào một phần trong bản xem trước, Then phần đó có viền và nhãn tên, và bảng thuộc tính mở đúng ô nhập của phần đó. Rê chuột trên PC hiện viền gợi ý.
- AC-19.2 (chế độ Sửa / Bấm thử): Given chế độ Sửa, When bấm vào nút Đồng ý, RSVP, Poll, Hồi âm, thẻ cào trong xem trước, Then chỉ chọn phần, không gửi phản hồi và không chạy hiệu ứng. Công tắc 'Bấm thử' cho tương tác như người nhận (vẫn không ghi phản hồi thật).
- AC-19.3 (phần trống): Given phần đang bật nhưng trống, Then xem trước (chỉ trong trình soạn) hiện khung giữ chỗ 'Chạm để thêm nội dung'; trang người nhận vẫn ẩn phần đó.
- AC-19.4 (đồng bộ hai chiều): When gõ trong bảng thuộc tính, Then xem trước cập nhật (gộp tối đa 200 ms như hiện tại) và vẫn giữ vị trí cuộn; When chọn phần trong dàn trang, Then xem trước cuộn tới phần đó.
- AC-19.5 (dàn trang): bật/tắt, kéo bằng chuột hoặc ngón tay qua nút nắm, nút lên/xuống, mũi tên trên nút nắm; vạch đánh dấu hiện đúng cả hai phía. Mỗi thay đổi là một bước Undo.
- AC-19.6 (điện thoại): Given 360 x 640, When ô nhập trong bảng trượt được focus, Then bảng mở toàn màn hình và ô nhập không bị bàn phím che; đóng bảng thì xem trước cuộn tới phần vừa sửa.
- AC-19.7 (trạng thái): xem trước đang tải có khung chờ; iframe lỗi hoặc không phản hồi có thông báo và nút 'Thử lại'; thư chưa có trang cuộn có nút 'Tạo trang web cuộn'; lỗi kiểm tra dữ liệu (WebProblems) có link nhảy tới phần bị lỗi.
- AC-19.8 (tiếp cận): mọi thao tác chọn phần làm được từ dàn trang bằng bàn phím; đổi phần đang sửa được đọc qua vùng `aria-live` ('Đang sửa: Kỷ niệm'); thứ tự focus: dàn trang → bảng thuộc tính → xem trước.
- AC-19.9 (bảo mật cầu nối): tin nhắn mới từ iframe ('select') chỉ nhận khi cùng origin và đúng cửa sổ iframe, có test như `isBridgeMessage` hiện có; dữ liệu nhận chỉ là id phần, kiểm tra id có trong danh sách.

Sửa chữ trực tiếp ngay trên bản xem trước: xem C-08.

### FR-20 — Hiệu ứng đợt 2 (MỚI, yêu cầu 3)
**User stories**
- US-20.1: Là người tạo, tôi muốn có thêm cách mở thư, hạt nền và kiểu hiện chữ/ảnh/con số, để trang web hợp với dịp và gu của mình.
- US-20.2: Là người tạo, tôi muốn xem thử từng hiệu ứng trước khi chọn.
- US-20.3: Là người nhận trên điện thoại tầm trung hoặc đã bật giảm chuyển động, tôi muốn trang vẫn mượt và đọc được đầy đủ.

**Danh sách bắt buộc** (lấy từ kế hoạch đợt 2 đã ghi trong SRS v1.6):

| Mục | Thêm | Bản thay thế khi giảm chuyển động |
|---|---|---|
| open | Vuốt xé mép phong bì | Nút 'Mở thư' (bấm hoặc Enter) mở ngay |
| textReveal | Mờ rồi rõ | Hiện ngay |
| photo | Dải phim ngang | Lưới ảnh tĩnh |
| particle | Tuyết, đom đóm, bong bóng | Tắt |
| counter | Vòng tròn chạy | Số cuối hiện ngay |

Bốn phong cách đợt 2 (Phim cũ, Vườn hoa, Tối giản thanh lịch, Lễ hội) và mọi hiệu ứng ngoài bảng trên: xem C-09.

**Tiêu chí nghiệm thu**
- AC-20.1: mỗi giá trị mới có trong enum `src/types/letter.ts`, Zod, `EFFECT_CATALOG` (nhãn tiếng Việt), hàm Ngẫu nhiên (kể cả băng rôn), và có test xác nhận mọi giá trị đều có nhãn và có cách hiển thị.
- AC-20.2: Given `prefers-reduced-motion: reduce`, When mở trang có bất kỳ hiệu ứng mới, Then nội dung hiện ngay theo cột 'Bản thay thế', không có chuyển động tự chạy.
- AC-20.3: 'Vuốt xé mép phong bì' gọi phát nhạc ngay trong thao tác của người dùng (iOS) và có cách mở bằng bàn phím.
- AC-20.4: hạt mới dùng chung `ParticleLayer` (một lớp, dừng khi tab ẩn), số hạt mỗi mức không vượt số hiện tại của cùng mức (mục FR-15).
- AC-20.5: hiệu ứng không che và không chặn nút bấm (`pointer-events: none` cho lớp trang trí); chữ hiện dần vẫn đọc đủ bằng trình đọc màn hình.
- AC-20.6: trong tab Phong cách, mỗi lựa chọn có nút 'Xem thử' chạy hiệu ứng trong khung xem trước; khi giảm chuyển động thì hiện ảnh tĩnh và mô tả.
- AC-20.7: mã của từng hiệu ứng được tải khi dùng; trang người nhận chỉ tải hiệu ứng thư đó chọn. Ghi kích thước gói JS của `/l/[slug]` trước và sau vào PR.
- AC-20.8: thư cũ (không có trường mới) hiển thị giống hệt trước khi thêm (test so ảnh chụp hoặc so `resolveWebStyle`).

### FR-21 — Thư viện mẫu có sẵn (MỚI, yêu cầu 4)
**User stories**
- US-21.1: Là người tạo, tôi muốn xem nhiều mẫu theo dịp, chọn một mẫu rồi sửa mọi thứ.
- US-21.2: Là người tạo, tôi muốn xem thử mặt thiệp và trang web của mẫu trước khi chọn.
- US-21.3: Là người tạo trên điện thoại, tôi muốn lướt thư viện mượt, không chờ lâu.

**Quy tắc**
- Mỗi mẫu là một bộ đầy đủ: hai mặt thiệp, chữ phong bì, màu phong bì và dấu sáp, khối tương tác, phong cách web, danh sách phần web. Mỗi mẫu thuộc **một trong 4 dịp** (`template_type`), không thêm giá trị mới cho `template_type` (DB có ràng buộc CHECK).
- Mẫu khai báo trong code (registry, có `id`, dịp, tên, mô tả, nhãn). 4 mẫu hiện có trở thành mẫu mặc định của từng dịp, giữ nguyên nội dung và đường dẫn `/xem-thu/[mau]`.
- Mẫu **không chứa ảnh tải lên** (ảnh phải thuộc bảng `uploads` của chủ thư). Chỗ ảnh để trống kèm gợi ý; chỉ dùng icon, sticker, nền giấy, màu, chữ.
- Chọn mẫu tạo bản sao độc lập (như `createFromTemplate`).

**Tiêu chí nghiệm thu**
- AC-21.1: mỗi mẫu qua `letterPayloadSchema`, QR ở mặt sau >= 252 px nằm trong lề an toàn, chữ >= 48 px, sticker trong kho, không có URL ảnh tải lên (test chạy qua toàn bộ registry).
- AC-21.2: `createFromTemplate` cho 4 mẫu hiện có trả kết quả giống trước khi đổi cấu trúc (test so khớp).
- AC-21.3: thư viện trong trình soạn và trang chủ lọc theo dịp; ô lọc rỗng hiện thông báo; ảnh mẫu thu nhỏ chỉ vẽ khi cuộn tới; dùng được ở 360 px (một cột) và bằng bàn phím.
- AC-21.4: Given đang có thay đổi chưa lưu, When chọn mẫu khác, Then hỏi xác nhận; thư đã xuất bản giữ quy tắc hiện tại (không đổi dịp).
- AC-21.5: mỗi mẫu có trang xem thử trang web không cần đăng nhập, không ghi DB.
- AC-21.6: thư đã tạo từ mẫu cũ vẫn mở, sửa và in như trước.

Số lượng mẫu đợt đầu, có lưu id mẫu vào thư hay không: xem C-10.

## 4. Yêu cầu phi chức năng

### 4.1. Ràng buộc chung cho phần mới (FR-18 → FR-21)
- **360 px:** không cuộn ngang ở 360 x 640; nút và vùng chạm mới tối thiểu 44 x 44 px CSS; không dùng chữ nhỏ hơn 12 px cho giao diện mới.
- **prefers-reduced-motion:** mọi chuyển động mới có bản thay thế tĩnh; không phóng/thu khung nhìn bằng hoạt ảnh.
- **Bàn phím & trình đọc màn hình:** mọi cử chỉ (kéo, chụm, vuốt, nhấn giữ, chạm vào iframe) có nút hoặc phím thay thế; focus thấy rõ; hộp thoại có tên, `aria-modal`, Esc để đóng, trả focus khi đóng; thay đổi trạng thái quan trọng đọc qua `aria-live`. Nội dung canvas truy cập được qua danh sách lớp. Mức WCAG chung: xem C-11.
- **Điện thoại tầm trung:** chỉ hoạt ảnh `transform`/`opacity`; một lớp hạt; dừng khi tab ẩn; không cập nhật store trên mỗi lần di chuyển ngón tay khi kéo; tải lười mã hiệu ứng và ảnh mẫu. Kiểm trên máy Android tầm trung thật của chủ dự án; ghi tên máy và kết quả vào biên bản Gate.
- **Thư cũ vẫn hợp lệ:** mọi trường mới là tùy chọn; không xóa hay đổi tên giá trị enum đã có; `strictObject` của Zod cập nhật cùng lúc với type; thư mẫu cũ trong `src/lib/test-fixtures.ts` phải qua Zod và hiển thị như trước; không cần migration.
- **Bản in không đổi:** thay đổi trình soạn (phóng to, danh sách lớp) không ảnh hưởng PDF; không đổi PRINT_CONFIG.

### 4.2. Hiệu năng & tương thích
`/l/[slug]` hiện phong bì dưới 2 giây trên 4G; ảnh web tải lười; mở phong bì và cuộn mượt. iOS Safari 16+, Chrome Android, Chrome/Edge/Safari desktop, và trình duyệt nhúng Threads/Messenger/Instagram/Zalo.

### 4.3. Dọn dữ liệu (60 ngày)
Thư hết hạn sau 60 ngày (`expires_at`); `GET /api/letters/[slug]` từ chối thư quá hạn. Cron (GitHub Actions gọi hằng ngày, xem C-07; còn chờ gắn secret `T-76`) xóa thư quá hạn, ảnh/nhạc mồ côi sau 24 giờ không gắn thư nào, và sổ đếm giới hạn cũ hơn 48 giờ. Không có chức năng tải bản lưu (ZIP/HTML); web gợi ý quay màn hình và nhắc hạn (hiện ở Thiệp của tôi). Tài khoản không bị xóa theo thư.

### 4.4. Bảo mật & chống spam
- Supabase bật RLS, không có policy cho anon; chỉ server truy cập bằng service role.
- `/api/upload` chỉ nhận WebP (kiểm MIME và chữ ký file), <= 500 KB.
- Không dùng captcha. Giới hạn (`src/lib/server/rate-limit.ts`), cửa sổ 1 giờ:

| Hành động | Giới hạn | Theo |
|---|---|---|
| Tải ảnh và tải nhạc (dùng chung) | 20 | IP và tài khoản |
| Tạo thiệp | 30 (cộng giới hạn 5 thiệp đang hoạt động) | IP và tài khoản |
| Sửa thiệp | 60 | Tài khoản |
| Gửi phản hồi | 20 | IP, từng thư |
| Ghi lượt mở | 10 | IP, từng thư |
| Gửi đánh giá trang chủ | 5 | IP |
| Ghi lượt truy cập trang chủ | 3 | IP |

- API công khai không trả `owner_id` hay IP hash; mọi URL ảnh/nhạc phải thuộc bảng `uploads` của đúng chủ và đúng thư.

### 4.5. Bản quyền
Sticker chỉ dùng nguồn mở hoặc miễn phí thương mại; người dùng tự chịu trách nhiệm với ảnh và nhạc tự tải lên. Nguồn và quyền dùng của 8 bản nhạc có sẵn: xem C-04.

## 5. Kiến trúc, dữ liệu & API

### 5.1. PRINT_CONFIG (giá trị trong code)
```ts
export const PRINT_CONFIG = {
  CANVAS: { width: 1760, height: 1240, safeMarginPx: 84, minQrPx: 252, defaultQrPx: 280, minFontPx: 48 },
  PAPER_A4_MM: { width: 210, height: 297 },
  BLEED_MM: 2,
  CARD_FACE_MM: { width: 105, height: 74 },
  MINI_CARD_MM: { x: 52.5, y: 207 },
  LETTER_MM: { width: 105, height: 222, offsetX: 52.5, offsetY: 37.5, panelHeight: 74, lineGap: 8 }, // không in từ v1.7
  ENVELOPE_C7_FLAT_MM: { bodyWidth: 114, bodyHeight: 81, sideFlap: 15, bottomFlap: 62, topFlap: 45,
    tuckTab: { width: 22, height: 10 }, tuckSlit: { width: 26, depth: 45 },
    sideFlapTaper: 8, bottomFlapTaper: 8, glueInset: 8, offsetX: 33, offsetY: 8 },
  EXPORT_PIXEL_RATIO: 2,
} as const;
```

### 5.2. Cơ sở dữ liệu (migrations `0001` → `0005`)
- `letters`: id, slug VARCHAR(12) UNIQUE, owner_id (auth.users, xóa theo), template_type CHECK 4 giá trị, title, canvas_data JSONB, web_config JSONB, view_count, creator_ip_hash, expires_at (mặc định +60 ngày), created_at, updated_at. Không còn edit_token.
- `responses`: letter_id, responder_name, action_type CHECK ('accept','rsvp','poll'), status, guest_count 0–20, poll_option, message. Hồi âm lưu dạng accept + status 'reply'.
- `uploads`: object_key, url, ip_hash, owner_id, letter_id (NULL = mồ côi), orphaned_at. Hàm `set_letter_uploads` chỉ gắn ảnh có owner_id trùng chủ thư; `take_orphan_uploads` cho cron.
- `rate_events`: sổ đếm giới hạn.
- `site_metrics`, `site_reviews` (`0004`, thêm cột `approved` ở `0005`): lượt truy cập và đánh giá trang chủ có kiểm duyệt.
- RLS bật trên mọi bảng, không policy; chỉ service role.

### 5.3. Hợp đồng dữ liệu (`src/types/letter.ts`, kiểm bằng `src/lib/validation.ts`)
- `canvas_data = { version: 2; width: 1760; height: 1240; faces: { front, inside }: { background, elements[] }; writingPage; letter; envelope: { monogram; line; frontText?; fontFamily } }`. `writingPage`, `letter` không dùng (FR-11).
- `CanvasElement`: id, type (`text | image | svg_icon | sticker_img | handwriting | lined_area | qr_code`), x, y, width?, height?, rotation, zIndex, locked?, các trường riêng (text, fontFamily, fontSize, fill, align, src, frame, filter, focus, borderWidth, borderColor, iconId, points, strokeWidth, lineStyle).
- `web_config = { recipientName; senderName; envelopeColor; waxSealColor; audio: { enabled; trackId; startTime; volume; customUrl?; customName? }; blocks: { acceptButton?; rsvp?; poll?; reply? }; sections?: WebSection[]; style?: WebStyleConfig }`.
- `WebStyleConfig = { theme; intensity; accent?; font?; textScale?; open?; textReveal?; photo?; particle?; counter?; celebrate?; garland? }`.
- Giới hạn chính (`LIMITS`): 5 thiệp đang hoạt động; 4 ảnh thiệp; 12 ảnh web; 8 ảnh Photobooth; 300 phần tử thiệp; 16 phần web; 3 khung tự do x 60 phần tử; thân request <= 1 MB.
- Mọi trường thêm sau v1.4 là tùy chọn để thư cũ vẫn hợp lệ. Quy tắc này áp dụng cho mọi thay đổi v2.0.

### 5.4. API

| Method | Endpoint | Bảo vệ | Mô tả |
|---|---|---|---|
| POST | /api/upload | Đăng nhập + Origin + giới hạn upload | WebP <= 500 KB → R2, ghi `uploads` trước → `{ url }` |
| POST | /api/upload/audio | Đăng nhập + Origin + giới hạn upload | Nhạc <= 5 MB (MP3/M4A/OGG/WAV/WebM) → `{ url, name }` |
| POST | /api/letters | Đăng nhập + Origin + giới hạn + 5 thiệp đang hoạt động | Zod → slug 12 ký tự → gắn ảnh/nhạc → `{ id, slug }` |
| GET | /api/letters/[slug] | Công khai | Kiểm hạn; không trả owner_id, IP hash; không tăng lượt mở |
| POST | /api/letters/[slug]/view | Công khai + giới hạn | Tăng lượt mở khi mở thư; bỏ qua chủ thiệp |
| POST | /api/letters/[slug]/responses | Công khai + giới hạn | Đồng ý / RSVP / Poll / Hồi âm; kiểm tra khối đang bật |
| GET | /api/me/letters | Đăng nhập | Danh sách thiệp + lượt mở + số phản hồi |
| GET / PATCH / DELETE | /api/me/letters/[id] | Đăng nhập + đúng chủ (+ Origin cho PATCH/DELETE) | Chi tiết; cập nhật giữ slug (gắn lại ảnh cả hai bên); xóa |
| DELETE | /api/me/account | Đăng nhập + Origin + xác nhận | Xóa tài khoản và mọi thiệp |
| GET | /api/community | Công khai | Thống kê và đánh giá trang chủ |
| POST | /api/community/visit | Origin | Tăng lượt truy cập |
| POST | /api/community/reviews | Origin + giới hạn | Gửi đánh giá |
| GET | /api/cron/cleanup | Header `Authorization: Bearer $CRON_SECRET` | Dọn thư hết hạn, upload mồ côi, sổ đếm. Lịch hằng ngày trong `cleanup.yml` (C-07) |
| GET | /auth/callback | — | Hoàn tất đăng nhập Supabase (chỉ chuyển hướng nội bộ) |

Mở rộng cho FR-19: thêm tin nhắn iframe → trình soạn `{ source: 'pls-preview', type: 'select', sectionId }` trong `preview-bridge.ts`; không thêm API.

## 6. Lộ trình & quy tắc làm việc
- Chặng 1–4 và bộ FR-18 → FR-21 đều đã code xong (363 unit tests pass, `eslint`, `typecheck`, `next build` pass). Các lỗi đã ghi (`B11`, `H6`, `T-84`, `T-85`) đều đã sửa. Phần còn lại gồm: chạy các Gate kiểm thử vật lý / máy thật của Chủ dự án (`T-49`, `T-23A`, `T-56`, `T-61`, `T-73`, `T-23B`), gắn Google OAuth Client ID/Secret trên Supabase, và chạy cron/deploy (`T-76`, `T-25`).
- Quy tắc bắt buộc: (1) PDF thiệp = ảnh chụp Stage `pixelRatio: 2`, đã ẩn Transformer và khung lề; chữ phong bì cũng là ảnh; không `pdf.text()`; (2) chỉ lưu tọa độ logic `1760 x 1240`, kích thước in chỉ từ `PRINT_CONFIG`; (3) miễn phí hoàn toàn (đã bỏ Donate QR); (4) commit sau mỗi task.

## 7. Cần chủ dự án chốt & trạng thái thực tế

Các mục C-01 → C-12 đã chốt và đa số đã áp dụng vào code (`Base_Task_Backlog_Phygital_Letter.xlsx`). Riêng **C-03** đã chuyển sang gỡ bỏ hẳn Donate QR theo yêu cầu ngày 01/12/2026; **C-04** còn chờ xác nhận bản quyền 8 bản nhạc có sẵn.

| Mã | Điểm lệch / câu hỏi | Tình trạng code hiện tại (05/12/2026) | Quyết định đã chốt | Trạng thái áp dụng |
|---|---|---|---|---|
| C-01 | Số ảnh tối đa trang web | `maxWebImages = 12` (Photobooth tối đa 8) | Giữ 12 ảnh trang web (Photobooth tối đa 8) | **Đã khớp code & tài liệu** |
| C-02 | Khung tự do (board) | Chỉ hiển thị khung của thư cũ tới khi hết hạn; trình soạn không tạo mới | Bỏ Khung tự do khỏi trình soạn | **Đã khớp code & tài liệu** |
| C-03 | Ủng hộ | Đã xóa `DonatePanel.tsx`, `public/donate-qr-bank.webp` và biến `NEXT_PUBLIC_DONATE_*` (`d53f250`) | Gỡ bỏ hẳn mục Donate QR khỏi web (01/12/2026) | **Đã xóa sạch** |
| C-04 | Nhạc | Đủ nhạc tự tải lên (<= 5 MB, cắt <= 110 giây); 8 bài WAV vẫn trong `public/audio/` | Giữ nhạc tự tải lên; 8 bài có sẵn chờ chủ dự án xác nhận quyền dùng & nén MP3 | **Chờ xác nhận bản quyền 8 bài** |
| C-05 | Lời kết trang cuộn | Đã có dòng credit, nhắc quay màn hình và ngày tự xóa sau 60 ngày (ẩn trên `/xem-thu`) | Đưa lại nhắc hạn 60 ngày và dòng credit nhỏ cuối trang | **Đã xong (`dd05ecd`)** |
| C-06 | Cộng đồng trang chủ | Đánh giá mặc định chờ duyệt (`0005_review_moderation.sql`); giới hạn visit 3 lần/IP/giờ | Duyệt mới hiện (`approved`); giới hạn lượt truy cập | **Đã xong (`dd05ecd`)** |
| C-07 | Nơi chạy production và lịch cron | Đã có Cloudflare Workers (`wrangler.jsonc`) + `.github/workflows/cleanup.yml` chạy hàng ngày | Production trên Cloudflare Workers; GitHub Actions gọi `/api/cron/cleanup` | **Đã có workflow; chờ test chạy `E5`** |
| C-08 | Sửa chữ trực tiếp trên bản xem trước web | Sửa trong bảng thuộc tính | Chưa làm; sửa trong bảng thuộc tính | **Đã chốt (chưa làm)** |
| C-09 | Phạm vi hiệu ứng | Chỉ danh sách FR-20 đợt 2; 1 lớp hạt | Chỉ danh sách đợt 2 FR-20; bỏ 4 phong cách đợt 2 | **Đã xong (`734e49c`, `eb096fd`)** |
| C-10 | Thư viện mẫu | 15 mẫu (thêm 3 mẫu Noel & Tết ngày 05/12/2026); không lưu id mẫu | 3 mẫu trang mỗi dịp (12 mẫu); không lưu id mẫu | **Đã xong (`67545ba`, `0c27f4d`)** |
| C-11 | Mức WCAG | Tuân thủ tiêu điểm rõ, vùng chạm, `aria-live`, `prefers-reduced-motion` | WCAG 2.2 AA | **Đã áp dụng & kiểm tra** |
| C-12 | Cử chỉ 2 ngón trên canvas điện thoại | Giữ 2 ngón co giãn/xoay phần tử; phóng khung bằng nút +/- | Phóng khung bằng nút; giữ 2 ngón cho phần tử | **Đã xong (`afabbd5`)** |
