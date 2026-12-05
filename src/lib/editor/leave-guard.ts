/**
 * Công tắc cho cảnh báo "Rời trang?" của trình soạn. Chỉ tắt khi chủ động chuyển trang
 * (đăng nhập Google) sau khi đã lưu bản nháp.
 */
let allowed = false;

export const allowLeave = () => {
  allowed = true;
};

export const keepLeaveWarning = () => {
  allowed = false;
};

export const isLeaveAllowed = () => allowed;
