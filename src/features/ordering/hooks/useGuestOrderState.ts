import { useCallback, useMemo, useState } from 'react';
import {
  MOCK_CAFE,
  MOCK_MENU_ITEMS,
  MOCK_TABLES,
} from '@/features/customer-menu/data/mockCafeData';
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
  orderNote: string;
  placedAt: string;
}

export interface GuestSession {
  nickname: string;
  orderType: OrderType;
  tableId: string | null;
  guestCountLabel: string;
  billNumber: number;
  sessionToken: string;
  isGroupOrder: boolean;
}

export type InstructionScope = 'item' | 'order';

const MAX_NICKNAME_LENGTH = 24;
const MAX_NOTE_LENGTH = 120;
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

function buildInitialMockCart(): CartItem[] {
  const hazelnut = MOCK_MENU_ITEMS.find((item) => item.id === 'item-hazelnut-mocha');
  const burger = MOCK_MENU_ITEMS.find((item) => item.id === 'item-signature-burger');
  const fries = MOCK_MENU_ITEMS.find((item) => item.id === 'item-truffle-fries');

  const initial: CartItem[] = [];
  if (hazelnut) {
    initial.push({
      cartItemId: `${hazelnut.id}::mod-hml-size:opt-hml-reg-hot::`,
      menuItem: hazelnut,
      selectedModifiers: [
        {
          groupId: 'mod-hml-size',
          groupName: 'Size & Temp',
          optionId: 'opt-hml-reg-hot',
          optionLabel: 'Regular · Hot',
          priceDeltaPaise: 0,
        },
      ],
      quantity: 1,
      note: '',
      unitTotalPaise: hazelnut.pricePaise,
    });
  }
  if (burger) {
    initial.push({
      cartItemId: `${burger.id}::mod-sb-style:opt-sb-classic::`,
      menuItem: burger,
      selectedModifiers: [
        {
          groupId: 'mod-sb-style',
          groupName: 'Preparation',
          optionId: 'opt-sb-classic',
          optionLabel: 'Classic',
          priceDeltaPaise: 0,
        },
      ],
      quantity: 1,
      note: '',
      unitTotalPaise: burger.pricePaise,
    });
  }
  if (fries) {
    initial.push({
      cartItemId: `${fries.id}::mod-tf-style:opt-tf-cheese::`,
      menuItem: fries,
      selectedModifiers: [
        {
          groupId: 'mod-tf-style',
          groupName: 'Topping',
          optionId: 'opt-tf-cheese',
          optionLabel: 'With cheese',
          priceDeltaPaise: 0,
        },
      ],
      quantity: 1,
      note: '',
      unitTotalPaise: fries.pricePaise,
    });
  }
  return initial;
}

export function useGuestOrderState() {
  const [session, setSessionState] = useState<GuestSession>(() => ({
    nickname: 'Tejas',
    orderType: 'dine_in',
    tableId: MOCK_TABLES[0]?.id ?? null,
    guestCountLabel: '2–4 Guests',
    billNumber: 12,
    sessionToken: createMockToken(),
    isGroupOrder: false,
  }));

  const [hasConfirmedSession, setHasConfirmedSession] = useState(false);
  const [cart, setCart] = useState<CartItem[]>(buildInitialMockCart);
  const [orders, setOrders] = useState<PlacedOrder[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [instructionScope, setInstructionScope] = useState<InstructionScope>('item');
  const [orderInstructions, setOrderInstructionsState] = useState('');
  const [waiterCallCount, setWaiterCallCount] = useState(0);

  const setGuestSession = useCallback(
    (input: {
      nickname: string;
      orderType: OrderType;
      tableId: string | null;
      guestCountLabel?: string;
    }) => {
      const cleanNickname = sanitizeText(input.nickname, MAX_NICKNAME_LENGTH) || 'Guest';
      setSessionState((prev) => ({
        ...prev,
        nickname: cleanNickname,
        orderType: input.orderType,
        tableId: input.orderType === 'dine_in' ? input.tableId : null,
        guestCountLabel: input.guestCountLabel ?? prev.guestCountLabel,
      }));
      setHasConfirmedSession(true);
    },
    []
  );

  const toggleGroupOrder = useCallback(() => {
    setSessionState((prev) => ({
      ...prev,
      isGroupOrder: !prev.isGroupOrder,
    }));
  }, []);

  const toggleFavorite = useCallback((itemId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  }, []);

  const setOrderInstructions = useCallback((value: string) => {
    setOrderInstructionsState(value.slice(0, MAX_NOTE_LENGTH));
  }, []);

  const callWaiter = useCallback(() => {
    setWaiterCallCount((count) => count + 1);
  }, []);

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

    const cleanOrderNote = sanitizeText(orderInstructions, MAX_NOTE_LENGTH);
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
      orderNote: cleanOrderNote,
      placedAt: new Date().toISOString(),
    };

    setOrders((prev) => [...prev, newOrder]);
    setCart([]);
    setOrderInstructionsState('');
    return newOrder;
  }, [cart, orderInstructions, orders]);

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
    toggleGroupOrder,
    favoriteIds,
    toggleFavorite,
    instructionScope,
    setInstructionScope,
    orderInstructions,
    setOrderInstructions,
    waiterCallCount,
    callWaiter,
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
