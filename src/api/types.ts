/** Response shapes of bolna-godown-be, snake_case as the API sends them. Money and percent are decimal text. */
export interface Profile {
  id: string;
  phone: string;
  name: string;
  role: 'owner' | 'floor_staff' | 'accountant' | string;
  warehouse_name: string | null;
  created_at: string;
  permissions: string[];
}

export interface InventoryItem {
  sku: string;
  item_name: string;
  category: string | null;
  qty_available: number;
  qty_reserved: number;
  reorder_level: number;
  unit: string;
  rack_location: string;
  unit_price: string;
  gst_percent: string;
  expiry_date: string | null;
  updated_at: string;
  qty_sellable: number;
  is_low_stock: boolean;
  is_expiring_soon: boolean;
  days_to_expiry: number | null;
  hsn_code: string | null;
}

export type MovementType = 'INWARD' | 'DAMAGE' | 'TRANSFER' | 'SALE';
export interface Movement {
  id: string;
  type: MovementType | string;
  sku: string;
  qty: number;
  from_location: string | null;
  to_location: string | null;
  reason: string | null;
  reference: string | null;
  performed_by: string;
  source: 'api' | 'voice' | string;
  created_at: string;
}
export interface InventoryItemDetail extends InventoryItem { recent_movements: Movement[] }

export interface VoiceToolCall {
  created_at: string;
  action: string | null;
  caller_phone: string | null;
  success: boolean;
  latency_ms: number | null;
}

export interface Dashboard {
  total_skus: number;
  low_stock_count: number;
  low_stock_items: Array<Pick<InventoryItem, 'sku' | 'item_name' | 'qty_available' | 'qty_reserved' | 'reorder_level'>>;
  expiring_soon_count: number;
  expired_count: number;
  total_inventory_value: string;
  total_finalized_revenue: string;
  final_invoice_count: number;
  draft_invoice_count: number;
  overdue_receivables: string;
  overdue_customer_count: number;
  open_purchase_orders: number;
  recent_voice_tool_calls: VoiceToolCall[];
  voice_tool_call_count: number;
  average_api_latency_ms: number;
  p95_api_latency_ms: number;
  http_request_count: number;
  error_rate: number;
  generated_at: string;
}

/** Only the fields Position reads from invoices and purchase orders. */
export interface DocumentTotal { id: string; total: string; status: string }

export interface NewItem {
  sku: string;
  item_name: string;
  category?: string;
  qty_available: number;
  qty_reserved?: number;
  reorder_level: number;
  unit: string;
  rack_location: string;
  unit_price: string;
  gst_percent: number;
  expiry_date?: string | null;
}
