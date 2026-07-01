import type { Context } from 'hono';

export type ErrorBody = {
  code: string;
  message: string;
  details?: unknown;
};

export function ok<T>(c: Context, data: T, status: 200 | 201 = 200) {
  return c.json(data, status);
}

export function fail(
  c: Context,
  status: 400 | 401 | 403 | 404 | 409 | 422 | 500,
  code: string,
  message: string,
  details?: unknown
) {
  const body: ErrorBody = { code, message };
  if (details !== undefined) body.details = details;
  return c.json(body, status);
}