import { AppError, type ErrorCode } from "@/server-core/errors";

type ApiSuccess<T> = { ok: true; data: T };
type ApiFailure = {
  ok: false;
  error: { code: ErrorCode; message: string; details?: unknown };
};

export function apiOk<T>(data: T): ApiSuccess<T> {
  return { ok: true, data };
}

export function apiError(
  code: ErrorCode,
  message: string,
  details?: unknown,
): ApiFailure {
  return {
    ok: false,
    error: details === undefined ? { code, message } : { code, message, details },
  };
}

export async function withApi<T>(
  handler: () => Promise<T> | T,
): Promise<T | ApiFailure> {
  try {
    return await handler();
  } catch (error) {
    if (error instanceof AppError) {
      return apiError(error.code, error.message, error.details);
    }
    return apiError("INTERNAL", "Internal error");
  }
}

export async function parseBody<T>(_request: Request): Promise<T> {
  void _request;
  throw new Error("Not implemented: parseBody (Task 3.x)");
}
