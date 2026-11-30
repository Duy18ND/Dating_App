-- 0005: Đánh giá trên trang chủ phải được chủ dự án duyệt rồi mới hiện (C-06, chốt 30/11/2026).
-- Duyệt: Supabase → Table Editor → site_reviews → đặt approved = true.

ALTER TABLE site_reviews ADD COLUMN IF NOT EXISTS approved BOOLEAN NOT NULL DEFAULT false;

-- Đánh giá gửi trước khi có duyệt đã hiện công khai, giữ nguyên trạng thái hiện.
UPDATE site_reviews SET approved = true WHERE created_at < '2026-12-01T00:00:00+07:00';

CREATE INDEX IF NOT EXISTS idx_site_reviews_approved_created_at
  ON site_reviews(created_at DESC) WHERE approved;
