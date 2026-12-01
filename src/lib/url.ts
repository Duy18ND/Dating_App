/** Chỉ nhận link http(s). Để riêng để trang người nhận không phải tải zod (T-67). */
export function isHttpUrl(value: string): boolean {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}
