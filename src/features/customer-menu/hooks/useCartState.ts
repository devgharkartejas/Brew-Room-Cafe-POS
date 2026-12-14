import { useMemo, useState } from 'react';
import {
  MOCK_CAFE_CONFIG,
  MOCK_INITIAL_CART,
  MOCK_TABLES,
} from '@/features/customer-menu/data/mockMenu';
import type {
  CartItem,
  MenuItem,
  MockOrderReceipt,
  OrderType,
  PaymentMethod,
} from '@/shared/types/pos';

const MAX_ITEM_QUANTITY = 20;
const MAX_NICKNAME_LENGTH = 32;

export function useCartState() {
  const [items, setItems] = useState<CartItem[]>(MOCK_INITIAL_CART);
  const [orderType, setOrderType] = useState<OrderType>('dine_in');
  const [tableId, setTableId] = useState<string>('tbl-07');
  const [customerNickname, setCustomerNickname] = useState<string>('Aarav');
  const [isGroupOrder, setIsGroupOrder] = useState<boolean>(true);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [lastReceipt, setLastReceipt] = useState<MockOrderReceipt | null>(null);

  const selectedTable = useMemo(
    () => MOCK_TABLES.find((t) => t.id === tableId) ?? MOCK_TABLES[0],
    [tableId]
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotalPaise = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPricePaise * item.quantity, 0),
    [items]
  );

  const taxPaise = useMemo(
    () => Math.round((subtotalPaise * MOCK_CAFE_CONFIG.taxRatePercent) / 100),
    [subtotalPaise]
  );

  const totalPaise = subtotalPaise + taxPaise;

  const updateNickname = (raw: string) => {
    setCustomerNickname(raw.slice(0, MAX_NICKNAME_LENGTH));
  };

  const addItem = (
    menuItem: MenuItem,
    selectedModifierIds: string[] = [],
    modifierSummary = '',
    unitPricePaise = menuItem.pricePaise,
    quantity = 1,
    notes?: string
  ) => {
    if (!menuItem.isAvailable) return;
    const boundedQty = Math.min(Math.max(1, Math.floor(quantity)), MAX_ITEM_QUANTITY);
    const normalizedIds = [...selectedModifierIds].sort();
    const trimmedNotes = notes?.trim().slice(0, 140) || undefined;

    setLastReceipt(null);
    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (line) =>
          line.menuItemId === menuItem.id &&
          line.notes === trimmedNotes &&
          line.selectedModifierIds.length === normalizedIds.length &&
          [...line.selectedModifierIds].sort().every((id, idx) => id === normalizedIds[idx])
      );

      if (existingIndex >= 0) {
        return prev.map((line, idx) =>
          idx === existingIndex
            ? {
                ...line,
                quantity: Math.min(line.quantity + boundedQty, MAX_ITEM_QUANTITY),
              }
            : line
        );
      }

      const newLine: CartItem = {
        lineId: `${menuItem.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        menuItemId: menuItem.id,
        name: menuItem.name,
        imageUrl: menuItem.imageUrl,
        unitPricePaise,
        modifierSummary,
        selectedModifierIds: normalizedIds,
        quantity: boundedQty,
        notes: trimmedNotes,
      };
      return [...prev, newLine];
    });
  };

  const updateQuantity = (lineId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((line) =>
          line.lineId === lineId
            ? { ...line, quantity: Math.min(line.quantity + delta, MAX_ITEM_QUANTITY) }
            : line
        )
        .filter((line) => line.quantity > 0)
    );
  };

  const removeItem = (lineId: string) => {
    setItems((prev) => prev.filter((line) => line.lineId !== lineId));
  };

  const placeMockOrder = () => {
    if (items.length === 0) return null;
    const safeNickname = customerNickname.trim() || 'Guest';
    const receipt: MockOrderReceipt = {
      billNumber: '#12',
      orderStatus: 'placed',
      orderType,
      tableCode: orderType === 'dine_in' ? selectedTable.code : null,
      customerNickname: safeNickname,
      paymentMethod,
      subtotalPaise,
      taxPaise,
      totalPaise,
      placedAtIso: new Date().toISOString(),
      itemCount,
    };
    setLastReceipt(receipt);
    setItems([]);
    return receipt;
  };

  const dismissReceipt = () => setLastReceipt(null);

  return {
    items,
    itemCount,
    orderType,
    setOrderType,
    tableId,
    setTableId,
    selectedTable,
    customerNickname,
    updateNickname,
    isGroupOrder,
    setIsGroupOrder,
    paymentMethod,
    setPaymentMethod,
    subtotalPaise,
    taxPaise,
    totalPaise,
    addItem,
    updateQuantity,
    removeItem,
    placeMockOrder,
    lastReceipt,
    dismissReceipt,
  };
}
