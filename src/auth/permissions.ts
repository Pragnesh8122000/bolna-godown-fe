/** Permission names, matching bolna-godown-be src/config/constants.js. The server is the authority. */
export const PERMISSIONS = {
  INVENTORY_READ: 'inventory:read',
  INVENTORY_WRITE: 'inventory:write',
  STOCK_INWARD: 'stock:inward',
  STOCK_DAMAGE: 'stock:damage',
  STOCK_TRANSFER: 'stock:transfer',
  INVOICE_DRAFT: 'invoice:draft',
  INVOICE_FINALIZE: 'invoice:finalize',
  PO_CREATE: 'po:create',
  CALL_OUTBOUND: 'call:outbound',
  METRICS_READ: 'metrics:read',
} as const;
export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export interface HasPermissions { permissions?: readonly string[] | null }

export function can(user: HasPermissions | null | undefined, permission: Permission): boolean {
  return !!user?.permissions?.includes(permission);
}

export const ROLE_NAMES: Record<string, string> = {
  owner: 'Owner',
  floor_staff: 'Floor staff',
  accountant: 'Accountant',
};
export const roleName = (role: string | null | undefined) => (role && ROLE_NAMES[role]) || 'Staff';
