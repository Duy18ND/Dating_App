# Danh sách kiểm tra bằng ảnh chụp màn hình (sau các lượt 1–6, 30/11/2026)

Tài liệu dùng cho hai người:

- **Chủ dự án**: làm theo từng bước, chụp màn hình (hoặc quay màn hình với mục ghi "Quay"), đặt tên file theo cột **Tên file**.
- **Gemini (người kiểm tra)**: đọc từng ảnh, so với cột **Kết quả đúng**, trả lời theo mẫu báo cáo ở cuối file.

Đặc tả gốc: `docs/SRS.md` v2.0 (mã AC-xx.y trong bảng). Phong cách giao diện: `DESIGN.md`.

## Chuẩn bị

- Bản cần thử: bản đã deploy mới nhất (hoặc `npm run build && npx next start`). Bản cũ trên `workers.dev` chưa có các thay đổi này.
- Supabase: đã **tắt CAPTCHA** (Authentication → Attack Protection) và đã chạy migration `0005_review_moderation.sql`.
- Cỡ màn: **Điện thoại** = máy thật (iPhone Safari và Android Chrome) hoặc DevTools 360 x 640 và 390 x 844. **PC** = 1366 x 768. **PC hẹp** = cửa sổ rộng khoảng 900 px.
- Tên file: `<mã>-<thiết bị>.png`, ví dụ `A1-pc.png`, `B3-iphone.mp4`.
- Không để lộ mật khẩu, email thật hay số tài khoản trong ảnh gửi đi.

## A. Đăng nhập và màu giao diện

| Mã | Làm gì | Chụp | Tên file | Kết quả đúng |
|---|---|---|---|---|
| A1 | Mở `/dang-nhap`, đăng nhập bằng tài khoản thử, bấm Đăng nhập **một lần** | Màn hình ngay sau khi bấm | `A1-pc.png` | Vào được trang đích. Không có dòng "Xác thực chống spam thất bại" |
| A2 | Ở trang chủ, bấm phím Tab vài lần | Một nút đang được focus | `A2-pc.png` | Viền focus màu nâu đậm, nhìn rõ trên nền ngà (không phải viền nâu nhạt mờ) |
| A3 | Nhìn chữ phụ (chữ xám nhỏ) ở trang chủ | Cận cảnh đoạn mô tả mẫu | `A3-pc.png` | Chữ phụ đọc rõ, không quá nhạt so với nền |

## B. Trình soạn thiệp trên điện thoại (T-50 → T-55)

Mở `/editor?template=confession`, ở tab **Bản in → Mặt trước**.

| Mã | Làm gì | Chụp | Tên file | Kết quả đúng |
|---|---|---|---|---|
| B1 | Chạm đúp vào chữ "Gửi cậu một điều nhỏ" | **Quay** từ lúc chạm tới khi bàn phím hiện | `B1-iphone.mp4`, `B1-android.mp4` | Hộp "Sửa chữ" hiện ở mép trên, bàn phím mở ngay, **không che** ô nhập (AC-18.1, 18.2) |
| B2 | Trong hộp, gõ "Tiếng Việt có dấu" bằng Telex | Hộp sau khi gõ | `B2-iphone.png` | Đủ dấu, không nhảy con trỏ; chữ trên thiệp đổi theo (AC-18.3) |
| B3 | Bấm nút quay lại của Android khi hộp đang mở | Màn hình sau khi bấm | `B3-android.png` | Hộp đóng, **vẫn ở trình soạn**, trang không tải lại (AC-18.4) |
| B4 | Mở tab Chữ → **Thêm chữ** | Màn hình ngay sau khi bấm | `B4-iphone.png` | Hộp sửa chữ mở, có bàn phím |
| B5 | Chạm sát cạnh (không trúng) icon ngôi sao nhỏ | Màn hình sau khi chạm | `B5-phone.png` | Icon được chọn (có khung chọn đỏ) (AC-18.5) |
| B6 | Chạm nhẹ vào chữ rồi nhấc tay, không kéo | So sánh vị trí trước/sau | `B6-before.png`, `B6-after.png` | Chữ không bị xê dịch (AC-18.6) |
| B7 | Chọn icon → bấm nút mũi tên bốn chiều trên thanh nổi → bấm "Dịch sang phải" 3 lần → Hoàn tác 1 lần | Sau 3 lần bấm và sau Hoàn tác | `B7-moved.png`, `B7-undo.png` | Icon dịch phải; một lần Hoàn tác đưa về chỗ cũ (AC-18.7) |
| B8 | Bấm **+** ở góc dưới phải khung thiệp tới 200% | Màn hình khi đã phóng | `B8-zoom.png` | Thiệp phóng to quanh phần tử đang chọn, có số 200% (AC-18.8) |
| B9 | Khi đang phóng, kéo vùng trống trên thiệp | **Quay** thao tác | `B9-pan.mp4` | Khung nhìn trượt theo ngón tay, phần tử không bị kéo theo |
| B10 | Bấm **Các lớp** (góc dưới trái) | Danh sách mở | `B10-layers.png` | Có tên từng phần tử (VD "Chữ: Gửi cậu…", "Icon: …"), phần tử khóa có ổ khóa (AC-18.9) |
| B11 | Chọn chữ → mở tab Chữ (bảng thuộc tính) | Màn hình 360 x 640 | `B11-sheet.png` | Bảng nằm **dưới** thiệp, vẫn thấy thiệp và chữ đang chọn (AC-18.10) |
| B12 | Trên PC, chạm đúp vào chữ | Màn hình | `B12-pc.png` | Vẫn sửa trực tiếp trên thiệp như cũ (AC-18.11) |

## C. Trình soạn trang web (T-57 → T-60)

Mở tab **Trang web** của cùng thiệp.

| Mã | Làm gì | Chụp | Tên file | Kết quả đúng |
|---|---|---|---|---|
| C1 | PC 1366: nhìn toàn màn hình | Toàn màn | `C1-pc.png` | 3 cột: danh sách phần, xem trước, bảng thuộc tính (tab Phần đang chọn / Phong cách / Nhạc nền) |
| C2 | Bấm vào phần "Lời muốn gửi cậu" trong khung xem trước | Toàn màn | `C2-pc.png` | Phần đó có viền đỏ; bảng bên phải hiện ô nhập của đúng phần đó (AC-19.1) |
| C3 | Ở chế độ thường, bấm nút **Đồng ý** trong xem trước | Toàn màn | `C3-pc.png` | Nút **không** chạy (không có pháo giấy), chỉ chọn phần Câu hỏi & Tương tác (AC-19.2) |
| C4 | Bật **Bấm thử**, bấm lại nút Đồng ý | Toàn màn | `C4-pc.png` | Hiệu ứng chạy như người nhận; dòng trên cùng ghi "Đang bấm thử như người nhận" |
| C5 | Bật một phần đang trống (VD Kỷ niệm) | Khung xem trước | `C5-pc.png` | Có khung nét đứt "Chạm để thêm nội dung" (AC-19.3) |
| C6 | Thu cửa sổ còn khoảng 900 px | Toàn màn | `C6-pc-narrow.png` | Còn xem trước + bảng; có nút **Các phần** mở danh sách |
| C7 | Kéo một phần trong danh sách xuống dưới | Lúc đang kéo | `C7-drag.png` | Có vạch màu đánh dấu chỗ thả (AC-19.5) |
| C8 | Điện thoại: mở tab Trang web | Toàn màn | `C8-phone.png` | Xem trước chiếm màn; thanh dưới có Các phần / Phong cách / Nhạc; **không** còn nút Soạn / Xem trước |
| C9 | Chạm một phần trên trang | Toàn màn | `C9-phone.png` | Bảng sửa mở nửa màn, có Phần trước / Phần sau |
| C10 | Chạm vào một ô gõ chữ trong bảng | **Quay** | `C10-phone.mp4` | Bảng mở toàn màn, ô đang gõ không bị bàn phím che (AC-19.6) |
| C11 | Tắt mạng rồi tải lại trang soạn, mở tab Trang web, chờ 15 giây | Khung xem trước | `C11-offline.png` | Thông báo "Chưa tải được bản xem trước" và nút **Thử lại** (AC-19.7) |

## D. Thư viện mẫu (T-70 → T-72)

| Mã | Làm gì | Chụp | Tên file | Kết quả đúng |
|---|---|---|---|---|
| D1 | Trang chủ, cuộn tới "Chọn một mẫu thiệp" | Toàn phần thư viện, PC và điện thoại | `D1-pc.png`, `D1-phone.png` | 12 mẫu, bộ lọc 5 nút; điện thoại một cột, không cuộn ngang |
| D2 | Bấm từng bộ lọc dịp | Mỗi dịp một ảnh | `D2-<dịp>.png` | Mỗi dịp đúng 3 mẫu, mẫu mặc định đứng đầu |
| D3 | Với **mỗi** mẫu mới, bấm "Xem thử trang web", mở thư, cuộn hết | Màn mở thư + 2–3 ảnh nội dung | `D3-<id>-1.png`… | Không chữ đè, không tràn; câu chữ tiếng Việt tự nhiên; màu và hiệu ứng hợp với tên mẫu |
| D4 | Trình soạn → tab Mẫu → đổi sang một mẫu khác khi **chưa sửa gì** | Màn hình | `D4-noconfirm.png` | Đổi ngay, không hỏi |
| D5 | Sửa một chữ rồi đổi mẫu | Hộp hỏi | `D5-confirm.png` | Có hỏi "Đổi mẫu sẽ bỏ những gì bạn vừa sửa" (AC-21.4) |
| D6 | Trình soạn → **Xem cả bộ** cho từng mẫu mới | Trang in 1 và 2 | `D6-<id>.png` | Mặt sau có QR ở góc trên phải, chữ không đè vùng dòng kẻ |

Id các mẫu mới: `confession-night`, `confession-diary`, `wedding-sage`, `wedding-blush`, `dinner-coffee`, `dinner-weekend`, `holiday-birthday`, `holiday-noel`. Đường dẫn: `/xem-thu/<id>`.

## E. Trang người nhận, ủng hộ, đánh giá, dọn dữ liệu (T-74 → T-77)

| Mã | Làm gì | Chụp | Tên file | Kết quả đúng |
|---|---|---|---|---|
| E1 | Xuất bản một thiệp thử | Hộp xuất bản, phần Ủng hộ | `E1-donate.png` | Ảnh QR rõ; có tên ngân hàng, STK, chủ TK và nút **Copy STK** (nếu đã điền biến `NEXT_PUBLIC_DONATE_*`) |
| E2 | Bấm Copy STK rồi dán vào ô ghi chú | Ô ghi chú | `E2-paste.png` | Dán ra đúng số tài khoản |
| E3 | Mở link `/l/<slug>` của thiệp vừa xuất bản, cuộn xuống cuối | Cuối trang | `E3-footer.png` | Có dòng "Mẹo nhỏ: quay màn hình… Thư sẽ tự xóa sau ngày …" và "Làm một lá thư miễn phí" |
| E4 | Trang chủ, gửi một đánh giá | Thông báo sau khi gửi | `E4-review.png` | "Đánh giá sẽ hiện sau khi được duyệt"; đánh giá **chưa** hiện trong danh sách |
| E5 | GitHub → Actions → Daily cleanup → Run workflow | Log của lần chạy | `E5-cleanup.png` | Bước "Call cleanup endpoint" xanh, in ra kết quả JSON |

## F. Hiệu ứng đợt 2 (lượt 7: T-62, T-65)

Mở `/xem-thu/confession` → **Phong cách & Hiệu ứng** → Cách mở thư: **Vuốt xé mép phong bì**. Thư phải có nhạc (bật nhạc trong trình soạn rồi xuất bản, hoặc dùng thư thật).

| Mã | Làm gì | Chụp | Tên file | Kết quả đúng |
|---|---|---|---|---|
| F1 | Nhìn phong bì trước khi mở | Toàn màn điện thoại | `F1-phone.png` | Có đường nét đứt ở mép trên và nút "Xé"; dòng hướng dẫn "Vuốt ngang dọc mép trên…" |
| F2 | Vuốt ngang khoảng 1/4 mép rồi thả | **Quay** | `F2-iphone.mp4` | Nút "Xé" đi theo ngón tay; thả giữa chừng thì thư **chưa** mở, nút trượt về |
| F3 | Vuốt hết mép | **Quay** có tiếng | `F3-iphone.mp4`, `F3-android.mp4` | Thư mở và **nhạc phát** (AC-20.3) |
| F4 | PC: Tab tới phong bì, nhấn Enter | Màn hình sau khi nhấn | `F4-pc.png` | Thư mở bằng bàn phím |
| F5 | Bật "Giảm chuyển động" của hệ điều hành, chạm phong bì | Màn hình | `F5-reduced.png` | Thư mở ngay, không chạy hiệu ứng (AC-20.2) |

## G. Hiệu ứng mới và nút "Xem thử" (lượt 8: T-63, T-64, T-66)

Chọn hiệu ứng ở `/xem-thu/confession` → **Phong cách & Hiệu ứng**; riêng G7–G9 làm trong trình soạn → **Trang web → Phong cách**.

| Mã | Làm gì | Chụp | Tên file | Kết quả đúng |
|---|---|---|---|---|
| G1 | Hạt nền: lần lượt Tuyết rơi, Đom đóm, Bong bóng; thử cả nền sáng (Thư tay) và nền tối (Đêm sao) | Mỗi hạt một ảnh mỗi nền | `G1-<hạt>-<nền>.png` | Nhìn thấy hạt trên cả hai nền, không che mất chữ |
| G2 | Chữ xuất hiện: Mờ rồi rõ, mở lại thư | **Quay** | `G2-phone.mp4` | Câu dẫn hiện từ mờ sang rõ |
| G3 | Ảnh: Dải phim ngang, cuộn tới Kỷ niệm, vuốt ngang | **Quay** | `G3-phone.mp4` | Khung phim có lỗ răng cưa, vuốt ngang mượt, cả trang không bị cuộn ngang, không có thanh cuộn dọc trong dải |
| G4 | Con số: Vòng tròn chạy, cuộn tới Con số | **Quay** | `G4-phone.mp4` | Vòng chạy từ đỉnh theo chiều kim đồng hồ rồi đầy; số đếm tăng |
| G5 | Bật "Giảm chuyển động" rồi lặp lại G1–G4 | Ảnh kỷ niệm và con số | `G5-reduced-photos.png`, `G5-reduced-counter.png` | Không có hạt; ảnh là lưới đứng yên; vòng đầy và số cuối hiện ngay (AC-20.2) |
| G6 | Điện thoại tầm trung: cuộn nhanh trang có hạt Bong bóng, mức Rực rỡ | **Quay** | `G6-android.mp4` | Không giật rõ rệt |
| G7 | Trình soạn: ở mỗi nhóm hiệu ứng bấm **Xem thử** | Mỗi nhóm một ảnh/quay | `G7-<nhóm>.png` | Khung xem trước chạy lại đúng hiệu ứng và cuộn tới chỗ thấy nó (AC-20.6) |
| G8 | Tắt phần Con số rồi bấm Xem thử ở "Hiển thị con số" | Màn hình | `G8-blocked.png` | Có dòng "Hãy bật phần Con số và điền nội dung để xem thử." |
| G9 | Xem thử "Cách mở phong bì", rồi bấm **Về trang đã mở** | Hai ảnh | `G9-sealed.png`, `G9-back.png` | Hiện phong bì đóng; bấm nút thì quay lại trang đã mở |

## Những gì ảnh không chứng minh được

Gemini không đánh giá được qua ảnh tĩnh (B1, B9, C10, F2, F3, G2–G4, G6): bàn phím có mở trong **cùng một lần chạm** không, độ mượt khi kéo, nhạc có phát khi mở thư không, và cảm giác khi dùng thật. Các mục B1, B9, C10 cần video; chủ dự án tự xác nhận thêm nhạc và độ mượt.

## Mẫu báo cáo cho Gemini

Trả về một bảng, mỗi dòng một mã:

| Mã | Kết quả (Đạt / Lỗi / Không đủ ảnh) | Mô tả lỗi (vị trí trên ảnh, điều thấy được) | Mức (Chặn / Nặng / Nhẹ) |
|---|---|---|---|

Chỉ báo điều nhìn thấy trên ảnh; điều đoán thì ghi rõ "đoán". Không tự đề xuất sửa code.
