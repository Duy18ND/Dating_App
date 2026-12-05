# Thư Nhỏ (Phygital Letter Studio)

Ứng dụng web thiết kế bộ thiệp mini in trên 1 tờ A4 hai mặt kèm trang web cuộn dọc tương tác mở bằng mã QR.

[Live Demo](https://dating-app.duy18namdinh.workers.dev) | [SRS (v2.0)](docs/SRS.md) | [Task Backlog (Excel)](docs/Base_Task_Backlog_Phygital_Letter.xlsx)

> **Summary (EN):** Thư Nhỏ (Phygital Letter Studio) is a personal web application for designing a printable two-sided A4 mini card and C7 envelope kit linked to an interactive QR-triggered web letter. It is built with Next.js App Router, React-Konva, jsPDF, Supabase, and Cloudflare Workers, following a documented SRS-to-backlog workflow with AI-assisted development. The project includes automated CI checks (ESLint, TypeScript, 363 Vitest tests including PGlite SQL migration tests) and daily scheduled cleanup for expired letters and orphaned storage files.

## Demo

| Trang chủ & thư viện mẫu | Trình soạn thiệp 2 mặt (React-Konva) |
|---|---|
| ![Trang chủ và thư viện mẫu](docs/images/home-templates.png) | ![Trình soạn thiệp 2 mặt](docs/images/editor-card.png) |

| Trình soạn trang web 3 cột & xem trước iframe | Trang người nhận sau khi mở phong bì |
|---|---|
| ![Trình soạn trang web 3 cột](docs/images/editor-web.png) | ![Trang người nhận](docs/images/recipient-letter.png) |

## Tính năng chính

- Thư viện 15 mẫu theo 4 dịp (tỏ tình/kỷ niệm, mời cưới, hẹn hò, sinh nhật/lễ), có nhóm nổi bật Noel & Tết, xem thử công khai tại `/xem-thu/[mau]`.
- Soạn thử không cần đăng nhập; chỉ đăng nhập khi xuất bản hoặc tải ảnh/nhạc riêng, bản nháp tự khôi phục sau khi đăng nhập.
- Trình soạn thiệp 2 mặt (canvas logic `1760 x 1240 px`) bằng React-Konva: chữ 12 font tiếng Việt, tối đa 4 ảnh WebP, 12 nền giấy, 25 sticker, vẽ tay, mã QR, Undo/Redo và tự động lưu nháp cục bộ (`localStorage`).
- Trình soạn trang web cuộn dọc (tối đa 12 ảnh web, Photobooth, thẻ cào, bộ đếm ngày, nhạc nền sẵn hoặc tự tải lên kèm cắt đoạn <= 110 giây) đồng bộ hai chiều với khung xem trước Điện thoại/PC.
- Trang người nhận `/l/[slug]` không cần đăng nhập: mở thư bằng dấu sáp/kéo nơ/nhấn giữ tim/vuốt xé mép, phát nhạc, chạy hiệu ứng nền và gửi phản hồi (Đồng ý, RSVP, Poll, Hồi âm).
- Trước khi xuất bản, cảnh báo chữ mẫu chưa sửa; sau xuất bản hiện ảnh mã QR để quét thử.
- Xuất file PDF 2 trang chuẩn 1 tờ A4 in đảo cạnh dài (phong bì C7 `114 x 81 mm` + thiệp phẳng `105 x 74 mm`) kèm hộp thoại hướng dẫn in.
- Tài khoản qua Supabase Auth (email/tên đăng nhập hoặc Google OAuth), quản lý tại `/thiep-cua-toi` (tối đa 5 thiệp hoạt động/tài khoản, tự hết hạn sau 60 ngày).

## Công nghệ

| Công nghệ | Dùng để làm gì |
|---|---|
| Next.js 16 (App Router) + React 19 + TypeScript | Khung ứng dụng full-stack, route API, SSR/static và kiểm tra kiểu |
| Tailwind CSS v4 + shadcn/Base UI | Hệ thống giao diện responsive (360 px đến 1920 px) |
| React-Konva + Konva + Zustand | Trình soạn canvas 2D, đường gióng, thao tác lớp và lịch sử Undo/Redo |
| jsPDF + qr-code-styling + @jsquash/webp | Tạo PDF A4 hai mặt, sinh mã QR và nén ảnh sang WebP phía trình duyệt |
| Zod | Kiểm tra dữ liệu đầu vào client/server và bảo toàn tương thích thư cũ |
| Supabase (Auth + Postgres RLS) | Xác thực tài khoản, lưu thư/phản hồi/upload và giới hạn tần suất (rate limit) |
| AWS SDK S3 (Cloudflare R2 / Supabase Storage S3) | Lưu trữ ảnh WebP và tệp âm thanh tách biệt khỏi database |
| OpenNext + Cloudflare Workers + GitHub Actions | Deploy production, CI kiểm thử, đẩy SQL migration và cron dọn dữ liệu |

## Kiến trúc

```mermaid
flowchart LR
  User["Trình duyệt (Người tạo / Người nhận)"] --> Proxy["Next.js App Router + src/proxy.ts (Cloudflare Workers)"]
  Proxy --> API["Route Handlers /api/* (Zod + Origin + Rate Limit)"]
  API --> SupaAuth["Supabase Auth (Cookie SSR / Google OAuth)"]
  API --> DB["Supabase Postgres (RLS bật, truy cập qua Service Role)"]
  API --> S3["Object Storage S3/R2 (Ảnh WebP & Nhạc)"]
  GHA["GitHub Actions (CI / Migrations / Daily Cleanup)"] --> API
  GHA --> DB
```

## Điểm kỹ thuật đáng chú ý

1. **Bản in A4 hai mặt đồng nhất giữa xem trước và PDF, không lỗi font tiếng Việt**
   - *Vấn đề:* `jsPDF` không hỗ trợ tốt font tiếng Việt mặc định và dễ lệch vị trí in 2 mặt khi kích thước màn hình thay đổi.
   - *Cách giải quyết:* Lưu tọa độ logic cố định `1760 x 1240 px`, tính kích thước tập trung từ `PRINT_CONFIG`; dựng mặt thiệp trên Stage ẩn với `pixelRatio: 2` (`3520 x 2480 px`) và dùng chung hàm vẽ vector `drawSheetVectors` cho cả bản xem trước lẫn PDF (không dùng `pdf.text()`).
   - *File liên quan:* `src/lib/print-config.ts`, `src/lib/print/sheet.ts`, `src/lib/client/export-pdf.tsx`.
2. **Dọn tệp mồ côi an toàn trên S3/R2 và giảm dung lượng JS trang người nhận**
   - *Vấn đề:* Ảnh/nhạc tải lên nhưng không xuất bản dễ gây rác lưu trữ; trang `/l/[slug]` nặng trên điện thoại nếu nạp sẵn mọi hiệu ứng.
   - *Cách giải quyết:* Gắn bảng `uploads` với `owner_id`/`letter_id`, cron hằng ngày xóa tệp mồ côi sau 24 giờ và tự khôi phục bản ghi (`restoreUploads`) nếu S3 xóa lỗi; tách dynamic import cho các hiệu ứng trong `lazy-parts.tsx` (commit `b335f2e` giảm JS `/l/[slug]` từ `86,2 KB` xuống `46,1 KB` gzip theo backlog `T-67`).
   - *File liên quan:* `src/lib/server/cleanup.ts`, `src/lib/server/r2.ts`, `src/components/viewer/lazy-parts.tsx`.
3. **Cầu nối hai chiều an toàn giữa trình soạn web và iframe xem trước**
   - *Vấn đề:* Cần iframe viewport thật để hiển thị đúng breakpoint/`dvh`, đồng thời cho bấm chọn phần trên bản xem trước mà không nhận thông điệp giả mạo.
   - *Cách giải quyết:* Dùng route `/editor/xem-truoc` giao tiếp qua `postMessage`, xác thực chặt `origin`, `source`, tag nguồn và kiểm tra `sectionId` tồn tại trong danh sách phần.
   - *File liên quan:* `src/lib/preview-bridge.ts`, `src/app/editor/xem-truoc/page.tsx`.

## Quy trình làm việc

Dự án cá nhân phát triển có sự hỗ trợ của AI theo 6 bước có vết kiểm chứng trong repo:
1. **SRS:** Đặc tả yêu cầu theo phiên bản v1.1 đến v2.0 (`FR-01` -> `FR-21`, bảng quyết định `C-01` -> `C-12`) tại `docs/SRS.md`.
2. **Chia task:** Tách thành 50 task theo chặng và mức ưu tiên kèm tiêu chí nghiệm thu trong `docs/Base_Task_Backlog_Phygital_Letter.xlsx`.
3. **Giao việc cho AI:** Phân công từng task theo phạm vi (`Opus`, `Sonnet`, `Gemini`, `Project Owner`) và đối chiếu theo mã commit.
4. **Review:** Thực hiện cross-review và kiểm tra bảo mật theo backlog (`T-48`, `T-41`, `T-36`) cùng ghi nhận lỗi QA (`B11`, `H6`).
5. **Test:** Chạy ESLint, TypeScript, 39 file Vitest (gồm test SQL migration trên PGlite) và `next build` tự động qua `.github/workflows/ci.yml`.
6. **Deploy:** Cấu hình OpenNext Cloudflare Workers (`wrangler.jsonc`), tự động đẩy SQL migration (`supabase-migrations.yml`) và cron dọn dữ liệu (`cleanup.yml`).

## Quản lý task

Tổng hợp từ sheet `Backlog` trong `docs/Base_Task_Backlog_Phygital_Letter.xlsx` (50 task: **35 Xong**, **5 Chờ QA máy thật**, **1 Đang làm**, **7 Chưa làm**, **2 Bỏ**):

| Nhóm việc | Số task | Hoàn thành | Đang làm |
|---|---:|---:|---:|
| Stage 1–4: Nền tảng, In A4, Tài khoản & Ra mắt | 14 | 10 | 0 |
| 5A — P0: Sửa trình soạn thiệp trên điện thoại (FR-18) | 7 | 4 | 0 |
| 5B — P1: Trình soạn trang web trực quan (FR-19) | 5 | 3 | 0 |
| 5C — P2: Hiệu ứng đợt 2 (FR-20) | 7 | 4 | 0 |
| 5D — P2: Thư viện 12 mẫu (FR-21) | 5 | 4 | 0 |
| 5E — P1: Đồng bộ code và quyết định SRS §7 | 5 | 3 | 1 |
| 5F — Cải thiện Auth & UX (01/12/2026) | 3 | 3 | 0 |
| 5G — Dùng thử không đăng nhập & sửa lỗi (05/12/2026) | 4 | 4 | 0 |

**Task tiêu biểu:** `T-29` (PDF 1 tờ A4 hai mặt, Xong) · `T-38` (Auth & phân quyền `/api/me/*`, Xong) · `T-57` (Cầu nối bấm chọn xem trước web, Xong) · `T-67` (Tải lười hiệu ứng `/l/[slug]`, Xong) · `T-79` (Google OAuth UX & lưu nháp `localStorage`, Xong) · `T-55` (Bảng thuộc tính mobile không che phần tử đang chọn, Xong) · `T-76` (Lên lịch & kiểm thử cron dọn dữ liệu, Đang làm) · `T-81` (Sửa lỗi QA `B11` & `H6`, Xong) · `T-83` (Giữ nháp đang dở, dời ngày mẫu, cảnh báo chữ mẫu, giữ `next`, Xong).

**Việc còn lại:** 6 Gate kiểm thử máy thật/in giấy 180–200 gsm (`T-49`, `T-23A`, `T-56`, `T-61`, `T-73`, `T-23B`), kiểm chứng chạy cron production (`T-76`) và bước ra mắt (`T-25`).

## Chạy local

**Yêu cầu:** Node.js 22, npm, dự án Supabase (Auth + Postgres), kho lưu trữ Cloudflare R2 hoặc Supabase Storage S3.

```bash
npm install
cp .env.example .env.local   # Trên Windows PowerShell: Copy-Item .env.example .env.local
# Chạy lần lượt supabase/migrations/0001_init.sql -> 0005_review_moderation.sql trên Supabase
npm run dev
```

**Biến môi trường (`.env.example`):**
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`: Kết nối Supabase phía server (bỏ qua RLS để API kiểm tra quyền).
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Khởi tạo phiên đăng nhập trên trình duyệt.
- `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `NEXT_PUBLIC_R2_PUBLIC_URL`: Kết nối và đường dẫn công khai kho ảnh/nhạc.
- `R2_ENDPOINT`, `R2_REGION`: Tùy chọn khi dùng Supabase Storage S3 thay Cloudflare R2.
- `IP_HASH_SALT`, `CRON_SECRET`: Chuỗi bí mật hash IP rate-limit và xác thực endpoint `/api/cron/cleanup`.
- `NEXT_PUBLIC_SITE_URL`: Domain gốc dùng cho metadata OpenGraph (`http://localhost:3000` khi chạy local).

## Kiểm thử và deploy

- **Kiểm thử cục bộ:** `npm run lint`, `npm run typecheck`, `npm test` (39 file test / 363 test case Vitest, chạy qua `scripts/test.mjs`), `npm run build`.
- **CI/CD (GitHub Actions):** `ci.yml` chạy đủ 4 bước kiểm tra khi push/PR; `supabase-migrations.yml` tự đẩy SQL khi đổi `supabase/migrations/**`; `cleanup.yml` gọi `/api/cron/cleanup` lúc `02:00` giờ Việt Nam hằng ngày.
- **Deploy production:** Build và đẩy lên Cloudflare Workers qua `npm run cf:deploy` (cấu hình tại `wrangler.jsonc` và `open-next.config.ts`). Trên Windows, `cf:build` cần quyền tạo symlink (bật Developer Mode) và có thể lỗi `ENOENT` khi đường dẫn dự án có dấu tiếng Việt; khi đó build từ đường dẫn không dấu, WSL hoặc Linux.

## Hạn chế hiện tại và hướng phát triển

- **Hạn chế:** Chưa hoàn tất in thử giấy 180–200 gsm (Gate 2) và QA trực tiếp trên iPhone Safari / Android Chrome; 8 bản nhạc `.wav` trong `public/audio/` đang chờ xác nhận bản quyền và nén MP3 (`C-04`); giới hạn 5 thiệp hoạt động và tự xóa sau 60 ngày.
- **Hướng phát triển:** Hoàn tất các Gate kiểm thử thực tế, xác nhận cron dọn dữ liệu trên production (`T-76`), bổ sung sửa chữ trực tiếp trên khung xem trước web (`C-08`).
