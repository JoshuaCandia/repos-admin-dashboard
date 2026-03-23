import type { AppError, Result } from '@/lib/types';

export function ok<T>(data: T): Result<T, never> {
  return { ok: true, data };
}

export function err<E = AppError>(error: E): Result<never, E> {
  return { ok: false, error };
}

export function appError(code: string, message: string, details?: unknown): AppError {
  return { code, message, details };
}

export async function tryCatch<T>(
  fn: () => Promise<T>,
  errorCode: string = 'UNKNOWN_ERROR',
): Promise<Result<T>> {
  try {
    const data = await fn();
    return ok(data);
  } catch (e) {
    const message = e instanceof Error ? e.message : 'An unknown error occurred';
    return err(appError(errorCode, message, e));
  }
}
