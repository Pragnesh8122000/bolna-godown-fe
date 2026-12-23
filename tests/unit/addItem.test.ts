import { describe, expect, it } from 'vitest';
import { validateNewItem } from '../../src/pages/AddItemPage';

const ok = { sku: 'SKU-201', item_name: 'Basmati rice 25 kg', category: '', qty_available: '40', qty_reserved: '0', reorder_level: '10', unit: 'bag', rack_location: 'A-01', unit_price: '1850.00', gst_percent: '5', expiry_date: '' };

describe('add item checks', () => {
  it('accepts a valid item', () => { expect(validateNewItem(ok)).toEqual({}); });
  it('matches the server rules', () => {
    const e = validateNewItem({ ...ok, sku: 'bad sku', qty_available: '1.5', qty_reserved: '0', unit_price: '12.345', gst_percent: '7', unit: ' ' });
    expect(Object.keys(e).sort()).toEqual(['gst_percent', 'qty_available', 'sku', 'unit', 'unit_price']);
    expect(validateNewItem({ ...ok, qty_available: '2', qty_reserved: '3' }).qty_reserved).toMatch(/more than available/);
  });
});
