export type SubscriptionStatus = 'trial' | 'active' | 'grace' | 'paused';
export type StaffRole = 'admin' | 'manager' | 'kitchen' | 'waiter';
export type DietTag = 'veg' | 'vegan' | 'non_veg' | 'contains_nuts';
export type OrderType = 'dine_in' | 'takeaway';
export type BillStatus = 'open' | 'rejected' | 'cancelled' | 'paid' | 'unpaid';
export type OrderStatus =
  | 'placed'
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'served'
  | 'cancelled';
export type PaymentMethod = 'cash' | 'upi';

export interface Cafe {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  taxRate: number;
  isGstEnabled: boolean;
  planTier: string;
  subscriptionStatus: SubscriptionStatus;
  trialEndsAt: string | null;
  graceEndsAt: string | null;
  dayCloseHour: number;
  createdAt: string;
}

export interface CafeMember {
  id: string;
  cafeId: string;
  userId: string;
  displayName: string;
  role: StaffRole;
  isActive: boolean;
  createdAt: string;
}

export interface CafeTable {
  id: string;
  cafeId: string;
  code: string;
  area: string;
  capacity: number;
  qrToken: string;
  isActive: boolean;
  createdAt: string;
}

export interface MenuCategory {
  id: string;
  cafeId: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
}

export interface ModifierOption {
  id: string;
  label: string;
  priceDeltaPaise: number;
  isAvailable: boolean;
}

export interface ModifierGroup {
  id: string;
  name: string;
  required: boolean;
  maxSelect: number;
  options: ModifierOption[];
}

export interface MenuItem {
  id: string;
  cafeId: string;
  categoryId: string;
  name: string;
  description: string;
  pricePaise: number;
  dietTag: DietTag;
  modifiers: ModifierGroup[];
  imageUrl: string | null;
  isAvailable: boolean;
  createdAt: string;
}

export interface Bill {
  id: string;
  cafeId: string;
  tableId: string | null;
  orderType: OrderType;
  billNumber: number;
  customerNickname: string;
  sessionToken: string;
  status: BillStatus;
  subtotalPaise: number;
  taxPaise: number;
  discountPaise: number;
  discountReason: string | null;
  totalPaise: number;
  closedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export interface Order {
  id: string;
  cafeId: string;
  billId: string;
  status: OrderStatus;
  idempotencyKey: string;
  notes: string | null;
  acceptedBy: string | null;
  acceptedAt: string | null;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  cafeId: string;
  orderId: string;
  menuItemId: string;
  itemNameSnapshot: string;
  modifiersSnapshot: Array<{ groupName: string; optionLabel: string; priceDeltaPaise: number }>;
  unitPriceSnapshotPaise: number;
  taxRateSnapshot: number;
  quantity: number;
  notes: string | null;
  status: OrderStatus;
  createdAt: string;
}

export interface Payment {
  id: string;
  cafeId: string;
  billId: string;
  amountPaise: number;
  method: PaymentMethod;
  splitLabel: string | null;
  idempotencyKey: string;
  recordedBy: string;
  paidAt: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  cafeId: string;
  actorUserId: string;
  action: string;
  entityType: string;
  entityId: string;
  reason: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}
