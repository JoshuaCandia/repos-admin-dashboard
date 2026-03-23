export type Severity = 'critical' | 'high' | 'medium' | 'low';

export interface Finding {
  id: string;
  severity: Severity;
  title: string;
  description: string;
  file: string;
  lineStart: number;
  lineEnd: number;
  codeSnippet: string;
  suggestion: string;
}

export interface AppError {
  code: string;
  message: string;
  details?: unknown;
}

export type Result<T, E = AppError> =
  | { ok: true; data: T }
  | { ok: false; error: E };

export interface PaginationParams {
  page: number;
  perPage: number;
}
