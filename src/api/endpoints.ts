import { getData, request } from './client';
import type { Dashboard, DocumentTotal, InventoryItem, InventoryItemDetail, NewItem, Profile } from './types';

export const api = {
  login: (phone: string, pin: string) =>
    request<{ token: string; user: Profile }>('/auth/login', { method: 'POST', body: { phone, pin }, auth: false }),
  me: (signal?: AbortSignal) => getData<Profile>('/auth/me', { signal }),
  dashboard: (signal?: AbortSignal) => getData<Dashboard>('/metrics/dashboard', { signal }),
  inventory: (q: { search?: string; low_stock?: boolean; expiring_soon?: boolean } = {}, signal?: AbortSignal) =>
    getData<InventoryItem[]>('/inventory', { query: q, signal }),
  item: (sku: string, signal?: AbortSignal) => getData<InventoryItemDetail>(`/inventory/${encodeURIComponent(sku)}`, { signal }),
  addItem: (item: NewItem) => getData<InventoryItem>('/inventory', { method: 'POST', body: item }),
  draftInvoices: (signal?: AbortSignal) => getData<DocumentTotal[]>('/invoices', { query: { status: 'DRAFT' }, signal }),
  openPurchaseOrders: (signal?: AbortSignal) => getData<DocumentTotal[]>('/purchase-orders', { query: { status: 'OPEN' }, signal }),
};
