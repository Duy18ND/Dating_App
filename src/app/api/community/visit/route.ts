import { recordSiteVisit } from "@/lib/server/community";
import { ApiError, assertSameOrigin, handle, json } from "@/lib/server/http";
import { enforceRateLimit } from "@/lib/server/rate-limit";

export async function POST(request: Request) {
  return handle(async () => {
    assertSameOrigin(request);
    try {
      await enforceRateLimit(request, "siteVisit");
    } catch (error) {
      // Quá giới hạn: không đếm thêm, nhưng không báo lỗi cho người xem trang.
      if (error instanceof ApiError && error.status === 429) return json({ ok: true, visits: null });
      throw error;
    }
    const visits = await recordSiteVisit();
    return json({ ok: true, visits });
  });
}
