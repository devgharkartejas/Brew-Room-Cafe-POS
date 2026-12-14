import { useCallback, useMemo, useState } from 'react';
import { MOCK_CAFE, MOCK_TABLES } from '@/features/customer-menu/data/mockCafeData';
import type { MenuItem, OrderStatus, OrderType } from '@/shared/types/pos';

export interface SelectedModifier {
  groupId: string;
  groupName: string;
  optionId: string;
  optionLabel: string;
  priceDeltaPaise: number;
}

export interface CartItem {
  cartItemId: string;
  menuItem: MenuItem;
  selectedModifiers: SelectedModifier[];
  quantity: number;
  note: string;
  unitTotalPaise: number;
}

export interface PlacedOrderLine {
  id: string;
  menuItemId: string;
  name: string;
  modifiersLabel: string;
  quantity: number;
  unitTotalPaise: number;
  lineTotalPaise: number;
  note: string;
}

export interface PlacedOrder {
  id: string;
  orderNumber: number;
  status: OrderStatus;
  items: PlacedOrderLine[];
  subtotalPaise: number;
  taxPaise: number;
  totalPaise: number;
  placedAt: string;
}

export interface GuestSession {
  nickname: string;
  orderType: OrderType;
  tableId: string | null;
  billNumber: number;
  sessionToken: string;
}

const MAX_NICKNAME_LENGTH = 24;
const MAX_NOTE_LENGTH = 140;
const MAX_ITEM_QUANTITY = 20;

const NEXT_MOCK_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  placed: 'accepted',
  accepted: 'preparing',
  preparing: 'ready',
  ready: 'served',
};

function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

function createMockToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `sess_${crypto.randomUUID()}`;
  }
  return `sess_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function buildModifierSignature(modifiers: SelectedModifier[]): string {
  return [...modifiers]
    .sort((a, b) => `${a.groupId}:${a.optionId}`.localeCompare(`${b.groupId}:${b.optionId}`))
    .map((m) => `${m.groupId}:${m.optionId}`)
    .join('|');
}

function computeTaxPaise(subtotalPaise: number): number {
  if (!MOCK_CAFE.isGstEnabled) return 0;
  return Math.round(subtotalPaise * MOCK_CAFE.taxRate);
}

export function useGuestOrderState() {
  const [session, setSessionState] = useState<GuestSession>(() => ({
    nickname: 'Aarav',
    orderType: 'dine_in',
    tableId: MOCK_TABLES[0]?.id ?? null,
    billNumber: 12,
    sessionToken: createMockToken(),
  }));

  const [hasConfirmedSession, setHasConfirmedSession] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<PlacedOrder[]>([]);

  const setGuestSession = useCallback(
    (input: { nickname: string; orderType: OrderType; tableId: string | null }) => {
      const cleanNickname = sanitizeText(input.nickname, MAX_NICKNAME_LENGTH) || 'Guest';
      setSessionState((prev) => ({
        ...prev,
        nickname: cleanNickname,
        orderType: input.orderType,
        tableId: input.orderType === 'dine_in' ? input.tableId : null,
      }));
      setHasConfirmedSession(true);
    },
    []
  );

  const addToCart = useCallback(
    (
      menuItem: MenuItem,
      selectedModifiers: SelectedModifier[],
      quantity: number,
      note = ''
    ) => {
      if (!menuItem.isAvailable) return;

      const boundedQty = Math.max(1, Math.min(MAX_ITEM_QUANTITY, Math.floor(quantity)));
      const cleanNote = sanitizeText(note, MAX_NOTE_LENGTH);
      const modifierDelta = selectedModifiers.reduce((sum, m) => sum + m.priceDeltaPaise, 0);
      const unitTotalPaise = menuItem.pricePaise + modifierDelta;
      const signature = `${menuItem.id}::${buildModifierSignature(selectedModifiers)}::${cleanNote}`;

      setCart((prev) => {
        const existingIndex = prev.findIndex((entry) => entry.cartItemId === signature);
        if (existingIndex >= 0) {
          return prev.map((entry, idx) =>
            idx === existingIndex
              ? {
                  ...entry,
                  quantity: Math.min(MAX_ITEM_QUANTITY, entry.quantity + boundedQty),
                }
              : entry
          );
        }

        return [
          ...prev,
          {
            cartItemId: signature,
            menuItem,
            selectedModifiers,
            quantity: boundedQty,
            note: cleanNote,
            unitTotalPaise,
          },
        ];
      });
    },
    []
  );

  const updateCartQuantity = useCallback((cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.cartItemId === cartItemId
            ? {
                ...entry,
                quantity: Math.min(MAX_ITEM_QUANTITY, entry.quantity + delta),
              }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart((prev) => prev.filter((entry) => entry.cartItemId !== cartItemId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const placeOrder = useCallback(() => {
    if (cart.length === 0) return null;

    const lines: PlacedOrderLine[] = cart.map((entry, idx) => ({
      id: `line-${Date.now()}-${idx}`,
      menuItemId: entry.menuItem.id,
      name: entry.menuItem.name,
      modifiersLabel: entry.selectedModifiers.map((m) => m.optionLabel).join(' · '),
      quantity: entry.quantity,
      unitTotalPaise: entry.unitTotalPaise,
      lineTotalPaise: entry.unitTotalPaise * entry.quantity,
      note: entry.note,
    }));

    const subtotalPaise = lines.reduce((sum, line) => sum + line.lineTotalPaise, 0);
    const taxPaise = computeTaxPaise(subtotalPaise);
    const totalPaise = subtotalPaise + taxPaise;

    // First order on a bill starts as 'placed'; subsequent orders on the same open bill auto-accept.
    const hasExistingActiveOrder = orders.some((order) => order.status !== 'cancelled');
    const initialStatus: OrderStatus = hasExistingActiveOrder ? 'accepted' : 'placed';

    const newOrder: PlacedOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: orders.length + 1,
      status: initialStatus,
      items: lines,
      subtotalPaise,
      taxPaise,
      totalPaise,
      placedAt: new Date().toISOString(),
    };

    setOrders((prev) => [...prev, newOrder]);
    setCart([]);
    return newOrder;
  }, [cart, orders]);

  const cancelOrder = useCallback((orderId: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId && (order.status === 'placed' || order.status === 'accepted')
          ? { ...order, status: 'cancelled' }
          : order
      )
    );
  }, []);

  const advanceMockOrderStatus = useCallback((orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const next = NEXT_MOCK_STATUS[order.status];
        return next ? { ...order, status: next } : order;
      })
    );
  }, []);

  const cartItemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotalPaise = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitTotalPaise * item.quantity, 0),
    [cart]
  );

  const cartTaxPaise = useMemo(() => computeTaxPaise(cartSubtotalPaise), [cartSubtotalPaise]);
  const cartTotalPaise = cartSubtotalPaise + cartTaxPaise;

  const activeOrders = useMemo(
    () => orders.filter((order) => order.status !== 'cancelled'),
    [orders]
  );

  const billSubtotalPaise = useMemo(
    () => activeOrders.reduce((sum, order) => sum + order.subtotalPaise, 0),
    [activeOrders]
  );

  const billTaxPaise = useMemo(() => computeTaxPaise(billSubtotalPaise), [billSubtotalPaise]);
  const billTotalPaise = billSubtotalPaise + billTaxPaise;

  const activeTable = useMemo(
    () => MOCK_TABLES.find((table) => table.id === session.tableId) ?? null,
    [session.tableId]
  );

  return {
    cafe: MOCK_CAFE,
    tables: MOCK_TABLES,
    session,
    activeTable,
    hasConfirmedSession,
    setGuestSession,
    cart,
    cartItemCount,
    cartSubtotalPaise,
    cartTaxPaise,
    cartTotalPaise,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    orders,
    activeOrders,
    billSubtotalPaise,
    billTaxPaise,
    billTotalPaise,
    placeOrder,
    cancelOrder,
    advanceMockOrderStatus,
  };
}
