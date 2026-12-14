import { apiErrorSchema } from "@/lib/contracts/match";

export class ApiClientError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
    this.status = status;
  }
}

const userVisibleApiCodes = new Set([
  "UNAUTHENTICATED",
  "INVALID_ORIGIN",
  "MATCH_NOT_FOUND",
  "DEMO_DISABLED",
  "INVALID_INPUT",
  "INVALID_STATE",
]);

export function userFacingApiMessage(cause: unknown, fallback: string) {
  if (cause instanceof ApiClientError && userVisibleApiCodes.has(cause.code)) return cause.message;
  return fallback;
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...init?.headers,
    },
    credentials: "include",
  });

  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const parsed = apiErrorSchema.safeParse(body);
    if (parsed.success) {
      throw new ApiClientError(parsed.data.error.message, parsed.data.error.code, response.status);
    }
    throw new ApiClientError("Không thể kết nối tới máy chủ.", "UNKNOWN_ERROR", response.status);
  }

  return body as T;
}
