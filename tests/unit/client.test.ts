import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, request, setUnauthorizedHandler } from '../../src/api/client';
import { api } from '../../src/api/endpoints';
import { tokenStore } from '../../src/auth/tokenStore';

type Call = { url: string; init: RequestInit };
let calls: Call[] = [];

function respond(status: number, body: unknown, headers: Record<string, string> = {}) {
  return vi.fn(async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(body === undefined ? '' : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } });
  });
}

beforeEach(() => { calls = []; tokenStore.clear(); setUnauthorizedHandler(null); });
afterEach(() => { vi.unstubAllGlobals(); });

describe('api client', () => {
  it('sends the bearer token and unwraps data', async () => {
    tokenStore.set('test-token');
    vi.stubGlobal('fetch', respond(200, { success: true, data: [{ sku: 'SKU-101' }], count: 1 }));
    const items = await api.inventory({ low_stock: true, search: 'rice' });
    expect(items).toEqual([{ sku: 'SKU-101' }]);
    expect(calls[0]!.url).toBe('/api/inventory?low_stock=true&search=rice');
    expect((calls[0]!.init.headers as Record<string, string>).Authorization).toBe('Bearer test-token');
  });

  it('leaves false and empty query values out', async () => {
    vi.stubGlobal('fetch', respond(200, { success: true, data: [] }));
    await api.inventory({ low_stock: false, search: '' });
    expect(calls[0]!.url).toBe('/api/inventory');
  });

  it('login reads token and user from the top level and sends no token', async () => {
    tokenStore.set('old');
    vi.stubGlobal('fetch', respond(200, { success: true, token: 'new-token', user: { id: 'u1', role: 'owner' } }));
    const out = await api.login('+91 98765 43210', '1234');
    expect(out.token).toBe('new-token');
    expect(out.user.role).toBe('owner');
    expect((calls[0]!.init.headers as Record<string, string>).Authorization).toBeUndefined();
    expect(JSON.parse(String(calls[0]!.init.body))).toEqual({ phone: '+91 98765 43210', pin: '1234' });
  });

  it('a 401 on an authenticated request calls the handler and throws', async () => {
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    tokenStore.set('expired');
    vi.stubGlobal('fetch', respond(401, { success: false, error: { message: 'Invalid or expired token' } }));
    await expect(api.me()).rejects.toMatchObject({ status: 401, message: 'Invalid or expired token' });
    expect(handler).toHaveBeenCalledOnce();
  });

  it('a 401 on sign in does not end a session', async () => {
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    vi.stubGlobal('fetch', respond(401, { success: false, error: { message: 'Invalid phone or PIN' } }));
    await expect(api.login('9876543210', '0000')).rejects.toBeInstanceOf(ApiError);
    expect(handler).not.toHaveBeenCalled();
  });

  it('maps message, field and Retry-After', async () => {
    vi.stubGlobal('fetch', respond(400, { success: false, error: { message: 'sku may contain only letters', details: { field: 'sku' } } }));
    await expect(request('/inventory', { method: 'POST', body: {} })).rejects.toMatchObject({ status: 400, field: 'sku', message: 'sku may contain only letters' });
    vi.stubGlobal('fetch', respond(429, { success: false, error: { message: 'Too many attempts' } }, { 'Retry-After': '600' }));
    await expect(request('/auth/login', { method: 'POST', auth: false })).rejects.toMatchObject({ status: 429, retryAfterSec: 600 });
  });

  it('falls back to a plain message for non-JSON errors', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<html>Bad gateway</html>', { status: 502 })));
    await expect(request('/health')).rejects.toMatchObject({ status: 502, message: 'Request failed (502)' });
  });

  it('network failure is status 0', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('fetch failed'); }));
    await expect(request('/health')).rejects.toMatchObject({ status: 0 });
  });

  it('abort is passed through, not turned into an ApiError', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new DOMException('aborted', 'AbortError'); }));
    await expect(request('/health')).rejects.toHaveProperty('name', 'AbortError');
  });
});
