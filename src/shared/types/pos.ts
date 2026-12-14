export type StaffRole = 'admin' | 'manager' | 'kitchen' | 'waiter';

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

export type DietTag = 'veg' | 'vegan' | 'contains_nuts';

export type DietFilter = 'all' | DietTag;

export type DiscoveryFilter =
  | 'recommended'
  | 'bestsellers'
  | 'new_arrivals'
  | 'seasonal'
  | 'under_299';

export type VibeId =
  | 'solo_escape'
  | 'better_together'
  | 'the_group_chat'
  | 'just_vibing'
  | 'study_and_sip'
  | 'sweet_moments';

export type SplitMode = 'equal' | 'by_item' | 'custom';

export interface SplitShare {
  id: string;
  label: string;
  amountPaise: number;
  isPaid: boolean;
}

export interface ModifierOption {
  id: string;
  name: string;
  priceDeltaPaise: number;
  isAvailable: boolean;
}

export interface ModifierGroup {
  id: string;
  name: string;
  required: boolean;
  minChoices: number;
  maxChoices: number;
  options: ModifierOption[];
}

export interface MenuCategory {
  id: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  pricePaise: number;
  dietTag: DietTag;
  modifiers: ModifierGroup[];
  imageUrl: string;
  isAvailable: boolean;
  isBestseller?: boolean;
  isNewArrival?: boolean;
  isSeasonal?: boolean;
  isRecommended?: boolean;
  vibeIds?: VibeId[];
  stockCount: number | null;
}

export interface VibeItem {
  id: VibeId;
  title: string;
  subtitle: string;
  imageUrl: string;
  accentTone: 'olive' | 'cherry' | 'espresso' | 'matcha' | 'latte' | 'muted_cherry';
}

export interface HeroFeaturedItem {
  id: string;
  badge: string;
  menuItemId: string;
  name: string;
  pricePaise: number;
  imageUrl: string;
}

export interface CafeTable {
  id: string;
  code: string;
  area: string;
  capacity: number;
}

export interface CartItem {
  lineId: string;
  menuItemId: string;
  name: string;
  imageUrl: string;
  unitPricePaise: number;
  modifierSummary: string;
  selectedModifierIds: string[];
  quantity: number;
  notes?: string;
}

export interface MockOrderReceipt {
  billNumber: string;
  orderStatus: OrderStatus;
  orderType: OrderType;
  tableCode: string | null;
  customerNickname: string;
  paymentMethod: PaymentMethod;
  subtotalPaise: number;
  taxPaise: number;
  totalPaise: number;
  placedAtIso: string;
  itemCount: number;
}
