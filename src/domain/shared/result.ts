export type AppErrorCode =
  | 'network'
  | 'not_found'
  | 'validation'
  | 'permission_denied'
  | 'forbidden'
  | 'conflict'
  | 'storage'
  | 'unknown';

export interface AppError {
  readonly code: AppErrorCode;
  /** Mensagem em linguagem simples, pronta para ser exibida ao usuário. */
  readonly message: string;
  readonly cause?: unknown;
}

export type Result<T, E extends AppError = AppError> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

export function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

export function fail(code: AppErrorCode, message: string, cause?: unknown): Result<never> {
  return { ok: false, error: { code, message, cause } };
}

export function isAppError(value: unknown): value is AppError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'code' in value &&
    'message' in value &&
    typeof (value as { message: unknown }).message === 'string'
  );
}
