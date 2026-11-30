@AGENTS.md

# Phygital Letter Studio

Đặc tả: `docs/SRS.md` (v2.0, chuẩn hơn file .docx). Backlog: `docs/BACKLOG.md` (T-01 → T-78); file .xlsx sinh lại từ BACKLOG.md và SRS mục 7.

## Quy tắc bắt buộc
1. PDF nội dung thiệp = ảnh chụp Stage (`pixelRatio: 2`, đã ẩn Transformer và khung lề an toàn) nhúng vào jsPDF. Chữ trên phong bì cũng nhúng dạng ảnh. Không dùng `pdf.text()` cho các chữ này.
2. Chỉ lưu tọa độ logic: mỗi mặt thiệp 1760 x 1240 px (= 105 x 74 mm). Không còn hỗ trợ khổ cũ. Kích thước in chỉ lấy từ `PRINT_CONFIG` (`src/lib/print-config.ts`).
3. Donate dùng ảnh QR tĩnh `public/donate-qr-*.webp` + nút Lưu ảnh và Copy STK. Không code API thanh toán.
4. Commit sau mỗi task.

## Quyết định bổ sung (đã chốt với chủ dự án, ghi đè SRS nếu khác)
- v1.6: làm bản web trước (Cửa 1) rồi mới tới in (Cửa 2) và tài khoản. Phong cách/hiệu ứng theo FR-15 (đợt 1: 4 phong cách), cuộn tự do; hiển thị PC/điện thoại theo FR-16. Ở chặng 1, sau mỗi bước dừng lại cho chủ dự án duyệt.
- Giữ hạn xóa 60 ngày. **Không** làm tải bản lưu (ZIP/HTML): người dùng tự quay màn hình, web chỉ gợi ý và nhắc hạn.
- v1.4: người tạo thiệp **bắt buộc đăng nhập** (email + mật khẩu, Google); người nhận không cần. Bỏ edit_token và /manage, thay bằng /thiep-cua-toi. Đường dẫn công khai giữ slug ngẫu nhiên, không đánh số. Thư vẫn hết hạn sau 60 ngày.
- Bảng `uploads` (url, ip_hash, owner_id, letter_id, created_at): ghi người tải lên (chỉ chủ ảnh gắn được vào thiệp của mình) và dọn ảnh không gắn với thư nào.
- `view_count` chỉ tăng khi người nhận bóc dấu sáp, không tăng trong `GET`.
- Supabase bật RLS, không có policy cho anon; chỉ server truy cập bằng service role key.
- `/api/upload` chỉ nhận WebP.
- Đã bỏ hẳn captcha Turnstile (chốt 30/11/2026). Không thêm lại nếu chủ dự án chưa yêu cầu.
- v1.8 (thay bộ in v1.3 và v1.7): **đúng 1 tờ A4 in hai mặt** (PDF 2 trang, in đảo cạnh dài). Trang 1: phong bì C7 liền mảnh có tai cài + khe cài (nửa trên) và **mặt trước thiệp** (nửa dưới). Trang 2: chỉ **mặt sau thiệp có QR**, nằm đúng sau lưng mặt trước. Thiệp phẳng 105 x 74, tự thiết kế cả hai mặt (`faces.front`, `faces.inside`). Mặt trước phong bì in 'Gửi [tên]' (`envelope.frontText`). Không thiệp gập, thư gấp 3, trang viết tay. Bản in không có chữ hướng dẫn; hướng dẫn chỉ trên web. QR chỉ ở mặt sau; tràn màu 2mm; một màu phong bì cho web và bản in.
- `LetterPanel.tsx`, `render-letter.ts`, `renderCardBack` và trường `letter`/`writingPage` đang để không (không in, không hiển thị); chỉ xóa khi chủ dự án yêu cầu.
- **Khung tự do** (`board`): đã bỏ khỏi trình soạn (C-02, 30/11/2026); chỉ còn hiển thị khung của thư cũ, ảnh trong khung vẫn phải nằm trong `collectWebImageUrls` (nếu không cron xóa). Xóa code khi các thư đó hết hạn. Đổi thứ tự phần bằng kéo tay. Ảnh web có `size`/`zoom`, chữ web có `style.textScale`; các trường này đều không bắt buộc.
- Ảnh thiệp tối đa 4, ảnh trang web tối đa **12** (C-01, 30/11/2026; Photobooth tối đa 8); upload 20 ảnh/IP/giờ.
- Chốt 30/11/2026 (SRS v2.0 mục 7): mỗi tài khoản tối đa 5 thiệp đang hoạt động; đánh giá trang chủ phải duyệt mới hiện; lịch dọn dữ liệu chạy bằng GitHub Actions (`.github/workflows/cleanup.yml`); production trên Cloudflare Workers; mức tiếp cận WCAG 2.2 AA; 3 mẫu trang web mỗi dịp.

## Phân công model
- Đã xong: các task v1.1, và T-26, T-27, T-28, T-30, T-31.
- Opus: T-45, T-48, T-32, T-29, T-38, T-41, T-36.
- Sonnet: T-44, T-33, T-35, T-46, T-47, T-34, T-37, T-39, T-40.
- Chủ dự án: T-02 (dịch vụ, khóa bí mật), T-49, T-23A, T-23B, T-25.

## Lệnh
`npm run dev` · `npm run lint` · `npm run typecheck` · `npm test` · `npm run build`
