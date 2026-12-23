import { tokenStore } from '../auth/tokenStore';

/** One error type for every failed request. status 0 = the server could not be reached. */
export class ApiError extends Error {
  readonly status: number;
  readonly field: string | null;
  readonly retryAfterSec: number | null;
  constructor(status: number, message: string, field: string | null = null, retryAfterSec: number | null = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.field = field;
    this.retryAfterSec = retryAfterSec;
  }
}

type UnauthorizedHandler = (message: string) => void;
let onUnauthorized: UnauthorizedHandler | null = null;
/** The auth provider registers this: on any 401 from an authenticated request the session is cleared. */
export function setUnauthorizedHandler(fn: UnauthorizedHandler | null) {
  onUnauthorized = fn;
}

export function apiBaseUrl(): string {
  const base = (import.meta.env?.VITE_API_BASE_URL as string | undefined) ?? '/api';
  return base.replace(/\/+$/, '');
}

export interface RequestOptions {
  method?: 'GET' | 'POST';
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  signal?: AbortSignal;
  /** false for sign-in: no token is sent and a 401 is a normal wrong-PIN answer. */
  auth?: boolean;
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v !== undefined && v !== null && v !== '' && v !== false) qs.set(k, String(v));
  }
  const s = qs.toString();
  return `${apiBaseUrl()}${path}${s ? `?${s}` : ''}`;
}

/** Sends a request and returns the parsed JSON body. Throws ApiError for anything but 2xx. */
export async function request<T = unknown>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, signal, auth = true } = opts;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = auth ? tokenStore.get() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(buildUrl(path, query), { method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal });
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') throw err;
    throw new ApiError(0, 'Can’t reach the server. Check the connection and try again.');
  }

  let json: unknown = null;
  const text = await res.text();
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
  }

  if (!res.ok) {
    const error = (json as { error?: { message?: unknown; details?: { field?: unknown } } } | null)?.error;
    const message = typeof error?.message === 'string' && error.message ? error.message : `Request failed (${res.status})`;
    const field = typeof error?.details?.field === 'string' ? error.details.field : null;
    const retry = Number(res.headers.get('Retry-After'));
    const apiError = new ApiError(res.status, message, field, Number.isFinite(retry) && retry > 0 ? retry : null);
    if (res.status === 401 && auth && onUnauthorized) onUnauthorized(message);
    throw apiError;
  }
  return json as T;
}

/** For endpoints that answer { success: true, data }. */
export async function getData<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const json = await request<{ data: T }>(path, opts);
  return json.data;
}
