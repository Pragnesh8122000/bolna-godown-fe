import type { InventoryItem } from '../api/types';

export type StockFilter = 'all' | 'low' | 'expiring';
export const STOCK_FILTERS: readonly StockFilter[] = ['all', 'low', 'expiring'];

export function parseFilter(v: string | null): StockFilter {
  return v === 'low' || v === 'expiring' ? v : 'all';
}

/** Filters use the API's own flags, so the counts and the list always agree with the server. */
export function matchesFilter(item: Pick<InventoryItem, 'is_low_stock' | 'is_expiring_soon'>, f: StockFilter): boolean {
  if (f === 'low') return item.is_low_stock;
  if (f === 'expiring') return item.is_expiring_soon;
  return true;
}

export function filterCounts(items: Array<Pick<InventoryItem, 'is_low_stock' | 'is_expiring_soon'>>): Record<StockFilter, number> {
  return {
    all: items.length,
    low: items.filter((i) => i.is_low_stock).length,
    expiring: items.filter((i) => i.is_expiring_soon).length,
  };
}

export const MOVEMENT_LABEL: Record<string, string> = { INWARD: 'Inward', DAMAGE: 'Damage', TRANSFER: 'Transfer', SALE: 'Sale' };
export const SOURCE_LABEL: Record<string, string> = { api: 'Web', voice: 'Phone call' };
export const ACTION_LABEL: Record<string, string> = {
  check_inventory: 'Checked stock',
  log_stock_movement: 'Logged a stock movement',
  draft_invoice: 'Drafted an invoice',
  finalize_invoice: 'Finalised an invoice',
  outbound_alert: 'Placed an alert call',
  post_call: 'Call finished, report saved',
  pre_call: 'Call starting',
};
export const actionLabel = (a: string | null) => (a && ACTION_LABEL[a]) || a || 'Unknown action';
