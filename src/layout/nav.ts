import { can, PERMISSIONS, type HasPermissions } from '../auth/permissions';
import type { LabelKey } from '../i18n/labels';
import type { IconName } from '../ui/Icon';

export interface NavItem { to: string; label: LabelKey; short: LabelKey; icon: IconName; end?: boolean }

/**
 * Phase 1 navigation only. Later screens (movements, invoices, purchase orders, calls) are added
 * here as they are built; they are not shown as placeholders.
 */
export function navFor(user: HasPermissions | null): NavItem[] {
  const items: NavItem[] = [];
  if (can(user, PERMISSIONS.METRICS_READ)) items.push({ to: '/', label: 'position', short: 'position', icon: 'home', end: true });
  else if (can(user, PERMISSIONS.INVENTORY_READ)) items.push({ to: '/', label: 'home', short: 'home', icon: 'home', end: true });
  if (can(user, PERMISSIONS.INVENTORY_READ)) items.push({ to: '/stock', label: 'stockRegister', short: 'stock', icon: 'box' });
  return items;
}
