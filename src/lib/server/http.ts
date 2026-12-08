import { NextRequest, NextResponse } from "next/server";
import type { ZodType } from "zod";

const errors = {
  UNAUTHENTICATED: [401, "Phiên đăng nhập không hợp lệ hoặc đã hết hạn."],
  MATCH_NOT_FOUND: [404, "Không tìm thấy yêu cầu đổi lớp."],
  INVALID_INPUT: [400, "Dữ liệu gửi lên không hợp lệ."],
  INVALID_ORIGIN: [403, "Nguồn gửi yêu cầu không hợp lệ."],
  DEMO_DISABLED: [404, "Chế độ tài khoản demo đang tắt."],
  INVALID_STATE: [409, "Trạng thái hiện tại không cho phép thao tác này."],
  INTERNAL_ERROR: [500, "Máy chủ chưa thể xử lý yêu cầu. Vui lòng thử lại."],
} as const;

export class ApiError extends Error {
  readonly status: number;

  constructor(readonly code: keyof typeof errors, message?: string) {
    super(message ?? errors[code][1]);
    this.status = errors[code][0];
  }
}

export function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export function api<Args extends unknown[]>(handler: (...args: Args) => Promise<NextResponse> | NextResponse) {
  return async (...args: Args): Promise<NextResponse> => {
    try {
      return await handler(...args);
    } catch (cause) {
      // Database errors can include query parameters. Keep them out of shared logs.
      if (!(cause instanceof ApiError)) console.error("Phase 2 API request failed.");
      const failure = cause instanceof ApiError ? cause : new ApiError("INTERNAL_ERROR");
      return json({ error: { code: failure.code, message: failure.message } }, failure.status);
    }
  };
}

export function isHttps(request: NextRequest) {
  return request.nextUrl.protocol === "https:" || process.env.VERCEL === "1";
}

export function requireSameOrigin(request: NextRequest) {
  const host = request.headers.get("host") ?? request.nextUrl.host;
  const protocol = isHttps(request) ? "https:" : "http:";
  if (request.headers.get("origin") !== `${protocol}//${host}`) throw new ApiError("INVALID_ORIGIN");
}

export async function readJson<T>(request: NextRequest, schema: ZodType<T>, allowEmpty = false): Promise<T> {
  let input: unknown;
  try {
    const raw = await request.text();
    input = allowEmpty && raw.trim() === "" ? {} : JSON.parse(raw);
  } catch {
    throw new ApiError("INVALID_INPUT");
  }
  const result = schema.safeParse(input);
  if (!result.success) throw new ApiError("INVALID_INPUT");
  return result.data;
}
