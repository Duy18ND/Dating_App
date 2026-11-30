# Product

<!-- impeccable:product-schema 1 -->

Nguồn: `docs/SRS.md` (v1.8) và `CLAUDE.md`. Khi lệch, hai file đó là chuẩn.

## Platform

web

## Users

- **Người tạo thiệp:** người trẻ Việt Nam 18–28 tuổi, biết đến sản phẩm qua Threads, thích tự cá nhân hóa quà tặng theo gu riêng, từ tối giản lãng mạn đến hài bằng meme. Họ thiết kế trên máy tính hoặc điện thoại, rồi tự in, cắt, dán. Bắt buộc đăng nhập.
- **Người nhận:** cầm thiệp giấy, quét mã QR (hoặc mở link), xem trang web trên điện thoại hay máy tính. Không cần đăng nhập.
- **Dịp ưu tiên:** tỏ tình và kỷ niệm. Khi nhu cầu giữa các dịp xung đột, chọn theo dịp này. Mời cưới, mời ăn/hẹn hò và sinh nhật/Giáng sinh dùng chung nền tảng đó.

## Product Purpose

Giúp một người làm ra món quà nhỏ cầm được trên tay và có phần sống trên màn hình: phong bì mini và thiệp hai mặt in trên một tờ A4, kèm mã QR mở trang web riêng có nhạc, ảnh, câu chuyện và phản hồi.

Thành công là khi:

- người tạo đi hết được từ chọn mẫu đến thiệp in ra, cắt dán khớp kích thước và quét được mã QR;
- người nhận mở được thư, nghe nhạc, đọc câu chuyện và trả lời mà không vướng đăng nhập.

## Positioning

Một thiết kế cho ra hai thứ gắn với nhau: bộ thiệp giấy tự lắp nằm trọn trên đúng một tờ A4 hai mặt, và trang web riêng mở từ mã QR trên thiệp. Sửa trang web không phải in lại thiệp.

## Operating Context

- Chọn mẫu → thiết kế hai mặt thiệp, phong bì và trang web → xem trước cả bộ → xuất bản → tải PDF → in, cắt, gấp, dán → tặng.
- Người nhận quét mã → mở thư (nhạc phát ngay trong thao tác chạm) → cuộn xem → trả lời.
- Người tạo xem phản hồi và quản lý trong "Thiệp của tôi".
- Link thường được mở trong trình duyệt nhúng của Threads, Messenger, Instagram, Zalo; ở đó đăng nhập Google thường bị chặn.
- Hướng dẫn mua giấy, keo, dụng cụ, in và lắp ráp chỉ nằm trên web. Bản in không có chữ hướng dẫn.

## Capabilities and Constraints

- Thiệp phẳng 105 x 74 mm, tự thiết kế cả hai mặt; QR chỉ ở mặt sau. Phong bì C7 liền mảnh. Kích thước chỉ lấy từ `PRINT_CONFIG`; mỗi mặt là canvas logic 1760 x 1240.
- Thiệp tối đa 4 ảnh; trang web tối đa 8 ảnh riêng. Tối đa 5 thiệp đang hoạt động mỗi tài khoản (theo commit `06256ae`; SRS còn ghi 5 thư/ngày).
- Trang web cuộn dọc, các phần bật/tắt và đổi thứ tự được; có tối đa 3 Khung tự do.
- Miễn phí, ủng hộ tự nguyện bằng ảnh QR tĩnh. Không có API thanh toán.
- Thư hết hạn sau 60 ngày và mã QR trên giấy ngừng hoạt động. Không có chức năng tải bản lưu; web gợi ý quay màn hình.

## Brand Commitments

- Tên: **Thư Nhỏ** (trong mã nguồn). Tài liệu đặc tả dùng tên dự án "Phygital Letter Studio".
- Logo: phong bì giấy Kraft đóng dấu sáp có trái tim (`src/components/BrandMark.tsx`).
- Giao diện và nội dung bằng tiếng Việt, xưng "bạn". Chữ phải hiện đủ dấu.

## Evidence on Hand

- 4 mẫu thiệp (`src/lib/templates.ts`), 4 phong cách web (`src/lib/web-styles.ts`), sticker meme (`public/stickers/memes/`), 8 bản nhạc (`public/audio/`).
- Chưa có kết quả nghiên cứu người dùng hay số liệu được ghi trong tài liệu. Không tự đặt ra lời chứng thực, số người dùng hay đánh giá. Số liệu và đánh giá cộng đồng chỉ lấy từ dữ liệu thật.

## Product Principles

1. **Thiệp của người dùng là nhân vật chính.** Giao diện giúp họ làm ra nó, không tranh sự chú ý.
2. **Màn hình và giấy phải khớp nhau.** Thứ thấy khi xem trước là thứ được in.
3. **Người nhận không gặp rào cản.** Không đăng nhập, mở được trên điện thoại.
4. **Nói trước giới hạn.** Hạn 60 ngày và khác biệt màu in được nói rõ trước khi người dùng tặng thiệp.
5. **Trang trí không cản việc.** Hiệu ứng không che nút, không làm khó đọc.

## Accessibility & Inclusion

- Dùng tốt ở bề ngang 360 px; nghiệm thu ở 360, 390, 768, 1366, 1920 px, iPhone Safari và Android Chrome.
- Tôn trọng `prefers-reduced-motion`: tắt hạt, gõ chữ và chuyển động; nội dung hiện ngay.
- Chữ trên trang người nhận đọc được bằng trình đọc màn hình, kể cả chữ trong Khung tự do và chữ gõ dần.
- "Nhấn giữ tim" và "Kéo nơ" có cách thay thế bằng bàn phím.
- Màu nhấn người dùng tự chọn phải đủ tương phản với nền.
- Chưa chốt: mức WCAG chung cho toàn sản phẩm.
