import { describe, expect, it } from 'vitest';
import { can, PERMISSIONS, roleName } from '../../src/auth/permissions';
import { navFor } from '../../src/layout/nav';
import { filterCounts, matchesFilter, parseFilter } from '../../src/lib/stock';

// Permission lists as bolna-godown-be src/config/constants.js sends them in /auth/me.
const owner = { permissions: Object.values(PERMISSIONS) };
const floor = { permissions: ['inventory:read', 'stock:inward', 'stock:damage', 'stock:transfer'] };
const accountant = { permissions: ['inventory:read', 'invoice:draft', 'metrics:read'] };

describe('permissions', () => {
  it('checks the real permission names', () => {
    expect(can(owner, PERMISSIONS.INVENTORY_WRITE)).toBe(true);
    expect(can(floor, PERMISSIONS.INVENTORY_WRITE)).toBe(false);
    expect(can(accountant, PERMISSIONS.INVENTORY_WRITE)).toBe(false);
    expect(can(floor, PERMISSIONS.METRICS_READ)).toBe(false);
    expect(can(accountant, PERMISSIONS.METRICS_READ)).toBe(true);
    expect(can(null, PERMISSIONS.INVENTORY_READ)).toBe(false);
    expect(can({ permissions: null }, PERMISSIONS.INVENTORY_READ)).toBe(false);
  });
  it('navigation follows permissions', () => {
    expect(navFor(owner).map((n) => n.label)).toEqual(['position', 'stockRegister']);
    expect(navFor(accountant).map((n) => n.label)).toEqual(['position', 'stockRegister']);
    expect(navFor(floor).map((n) => n.label)).toEqual(['home', 'stockRegister']);
    expect(navFor({ permissions: [] })).toEqual([]);
  });
  it('role names', () => {
    expect(roleName('floor_staff')).toBe('Floor staff');
    expect(roleName('unknown')).toBe('Staff');
  });
});

describe('stock filters', () => {
  const items = [
    { is_low_stock: true, is_expiring_soon: false },
    { is_low_stock: false, is_expiring_soon: true },
    { is_low_stock: true, is_expiring_soon: true },
    { is_low_stock: false, is_expiring_soon: false },
  ];
  it('counts and matches with the API flags', () => {
    expect(filterCounts(items)).toEqual({ all: 4, low: 2, expiring: 2 });
    expect(items.filter((i) => matchesFilter(i, 'low'))).toHaveLength(2);
    expect(parseFilter('junk')).toBe('all');
    expect(parseFilter('expiring')).toBe('expiring');
  });
});
