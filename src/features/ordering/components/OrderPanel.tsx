import { useState } from 'react';
import {
  CheckCircle2,
  ChefHat,
  Clock,
  Minus,
  Plus,
  QrCode,
  Receipt,
  Split,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { CartItem, GuestSession, PlacedOrder } from '@/features/ordering/hooks/useGuestOrderState';
import type { CafeTable, OrderStatus } from '@/shared/types/pos';
import { formatINR } from '@/shared/utils/currency';

interface OrderPanelProps {
  session: GuestSession;
  activeTable: CafeTable | null;
  cart: CartItem[];
  cartSubtotalPaise: number;
  cartTaxPaise: number;
  cartTotalPaise: number;
  orders: PlacedOrder[];
  billSubtotalPaise: number;
  billTaxPaise: number;
  billTotalPaise: number;
  isGstEnabled: boolean;
  taxRate: number;
  onUpdateCartQuantity: (cartItemId: string, delta: number) => void;
  onRemoveFromCart: (cartItemId: string) => void;
  onPlaceOrder: () => void;
  onCancelOrder: (orderId: string) => void;
  onAdvanceMockStatus: (orderId: string) => void;
  onOpenSplitBill: () => void;
  onOpenNicknameSheet: () => void;
}

const STATUS_BADGE_MAP: Record<
  OrderStatus,
  { label: string; className: string; icon: typeof Clock }
> = {
  placed: {
    label: 'Awaiting Staff',
    className: 'bg-warning-soft text-warning',
    icon: Clock,
  },
  accepted: {
    label: 'Accepted',
    className: 'bg-info-soft text-info',
    icon: CheckCircle2,
  },
  preparing: {
    label: 'Preparing',
    className: 'bg-preparing-soft text-preparing',
    icon: ChefHat,
  },
  ready: {
    label: 'Ready',
    className: 'bg-success-soft text-success',
    icon: CheckCircle2,
  },
  served: {
    label: 'Served',
    className: 'bg-info-soft text-info',
    icon: CheckCircle2,
  },
  cancelled: {
    label: 'Cancelled',
    className: 'bg-danger-soft text-danger',
    icon: XCircle,
  },
};

export function OrderPanel({
  session,
  activeTable,
  cart,
  cartSubtotalPaise,
  cartTaxPaise,
  cartTotalPaise,
  orders,
  billSubtotalPaise,
  billTaxPaise,
  billTotalPaise,
  isGstEnabled,
  taxRate,
  onUpdateCartQuantity,
  onRemoveFromCart,
  onPlaceOrder,
  onCancelOrder,
  onAdvanceMockStatus,
  onOpenSplitBill,
  onOpenNicknameSheet,
}: OrderPanelProps) {
  const [activeTab, setActiveTab] = useState<'cart' | 'track'>('cart');
  const taxPercentLabel = Math.round(taxRate * 100);
  const locationLabel =
    session.orderType === 'dine_in' && activeTable ? activeTable.code : 'Counter Takeaway';

  const handlePlaceOrder = () => {
    onPlaceOrder();
    setActiveTab('track');
  };

  return (
    <aside className="cafe-card flex flex-col overflow-hidden" aria-label="Order and bill panel">
      <div className="border-b border-border-subtle bg-surface-subtle px-5 py-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-ink-muted">Open Bill #{session.billNumber}</p>
            <p className="font-display text-lg font-bold text-espresso">
              {locationLabel} · {session.nickname}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenNicknameSheet}
            className="min-h-11 rounded-control border border-border-default bg-surface px-3 text-xs font-semibold text-ink-primary hover:bg-surface-muted"
          >
            Edit
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 rounded-control bg-surface p-1 border border-border-subtle">
          <button
            type="button"
            onClick={() => setActiveTab('cart')}
            className={`min-h-10 rounded-lg px-3 text-xs font-semibold transition-colors ${
              activeTab === 'cart'
                ? 'bg-primary text-white'
                : 'text-ink-secondary hover:bg-surface-subtle'
            }`}
          >
            Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('track')}
            className={`min-h-10 rounded-lg px-3 text-xs font-semibold transition-colors ${
              activeTab === 'track'
                ? 'bg-primary text-white'
                : 'text-ink-secondary hover:bg-surface-subtle'
            }`}
          >
            Track Bill ({orders.length})
          </button>
        </div>
      </div>

      {activeTab === 'cart' ? (
        <div className="flex flex-1 flex-col justify-between p-5">
          {cart.length === 0 ? (
            <div className="py-10 text-center">
              <Receipt className="mx-auto h-9 w-9 text-ink-muted" strokeWidth={1.5} />
              <p className="mt-3 font-semibold text-espresso">Your cart is empty</p>
              <p className="mt-1 text-xs text-ink-secondary">
                Tap + Add on any espresso, matcha, or bakery plate to begin.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {cart.map((item) => (
                <li
                  key={item.cartItemId}
                  className="rounded-card border border-border-subtle bg-surface-subtle/60 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-espresso">{item.menuItem.name}</p>
                      {item.selectedModifiers.length > 0 && (
                        <p className="mt-0.5 text-xs text-ink-secondary">
                          {item.selectedModifiers.map((m) => m.optionLabel).join(' · ')}
                        </p>
                      )}
                      {item.note && (
                        <p className="mt-1 text-xs italic text-ink-muted">Note: {item.note}</p>
                      )}
                    </div>
                    <p className="price text-sm text-espresso">
                      {formatINR(item.unitTotalPaise * item.quantity)}
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center gap-1 rounded-control border border-border-default bg-surface p-0.5">
                      <button
                        type="button"
                        onClick={() => onUpdateCartQuantity(item.cartItemId, -1)}
                        aria-label={`Decrease quantity of ${item.menuItem.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-primary hover:bg-surface-subtle"
                      >
                        <Minus className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                      <span className="price min-w-7 text-center text-sm text-espresso">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateCartQuantity(item.cartItemId, 1)}
                        aria-label={`Increase quantity of ${item.menuItem.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-primary hover:bg-surface-subtle"
                      >
                        <Plus className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveFromCart(item.cartItemId)}
                      aria-label={`Remove ${item.menuItem.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:bg-danger-soft hover:text-danger"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6 space-y-3 border-t border-border-subtle pt-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-ink-secondary">
                <span>Subtotal</span>
                <span className="price">{formatINR(cartSubtotalPaise)}</span>
              </div>
              {isGstEnabled && (
                <div className="flex justify-between text-ink-secondary">
                  <span>GST ({taxPercentLabel}%)</span>
                  <span className="price">{formatINR(cartTaxPaise)}</span>
                </div>
              )}
              <div className="flex justify-between pt-1 text-base font-bold text-espresso">
                <span>Order Total</span>
                <span className="price">{formatINR(cartTotalPaise)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={cart.length === 0}
              onClick={handlePlaceOrder}
              className="cafe-primary w-full"
            >
              Place Order · {formatINR(cartTotalPaise)}
            </button>
          </div>
        </div>
      ) : (
        <div id="track-order" className="space-y-4 p-5">
          {orders.length === 0 ? (
            <div className="py-8 text-center">
              <Clock className="mx-auto h-9 w-9 text-ink-muted" strokeWidth={1.5} />
              <p className="mt-3 font-semibold text-espresso">No orders placed yet</p>
              <p className="mt-1 text-xs text-ink-secondary">
                Your live kitchen status and bill summary will appear here.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {orders.map((order) => {
                  const badge = STATUS_BADGE_MAP[order.status];
                  const BadgeIcon = badge.icon;
                  const canCancel = order.status === 'placed' || order.status === 'accepted';
                  const canAdvance = order.status !== 'served' && order.status !== 'cancelled';

                  return (
                    <div
                      key={order.id}
                      className="rounded-card border border-border-subtle bg-surface-subtle/60 p-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-espresso">
                          Order #{order.orderNumber}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                        >
                          <BadgeIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
                          {badge.label}
                        </span>
                      </div>

                      <ul className="mt-2.5 space-y-1 text-xs text-ink-secondary">
                        {order.items.map((line) => (
                          <li key={line.id} className="flex justify-between gap-2">
                            <span>
                              {line.quantity}× {line.name}
                              {line.modifiersLabel ? ` (${line.modifiersLabel})` : ''}
                            </span>
                            <span className="price text-espresso">
                              {formatINR(line.lineTotalPaise)}
                            </span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-2.5">
                        {canCancel ? (
                          <button
                            type="button"
                            onClick={() => onCancelOrder(order.id)}
                            className="text-xs font-semibold text-danger hover:underline"
                          >
                            Cancel Order
                          </button>
                        ) : (
                          <span className="text-[11px] text-ink-muted">
                            {order.status === 'cancelled'
                              ? 'Cancelled before prep'
                              : 'In kitchen · ask staff to edit'}
                          </span>
                        )}

                        {canAdvance && (
                          <button
                            type="button"
                            onClick={() => onAdvanceMockStatus(order.id)}
                            className="rounded-lg border border-border-default bg-surface px-2.5 py-1 text-[11px] font-semibold text-matcha hover:bg-matcha-soft"
                          >
                            Simulate Next Stage
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2 rounded-card border border-border-subtle bg-surface-subtle p-4 text-sm">
                <div className="flex justify-between text-ink-secondary">
                  <span>Bill Subtotal</span>
                  <span className="price">{formatINR(billSubtotalPaise)}</span>
                </div>
                {isGstEnabled && (
                  <div className="flex justify-between text-ink-secondary">
                    <span>GST ({taxPercentLabel}%)</span>
                    <span className="price">{formatINR(billTaxPaise)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-border-subtle pt-2 font-bold text-espresso">
                  <span>Grand Total</span>
                  <span className="price text-base">{formatINR(billTotalPaise)}</span>
                </div>
              </div>

              <div className="grid gap-2.5">
                <button
                  type="button"
                  onClick={onOpenSplitBill}
                  disabled={billTotalPaise <= 0}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-control border border-border-default bg-surface px-4 text-sm font-semibold text-espresso hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Split className="h-4 w-4 text-matcha" strokeWidth={1.75} />
                  Group &amp; Split Bill
                </button>

                <div className="flex items-start gap-2.5 rounded-control border border-champagne bg-surface-subtle/70 p-3 text-xs text-ink-secondary">
                  <QrCode className="mt-0.5 h-4 w-4 shrink-0 text-espresso" strokeWidth={1.75} />
                  <span>
                    Pay via <strong>Cash</strong> or <strong>Cafe UPI QR</strong> at your table or
                    counter. Staff confirms receipt before closing your bill.
                  </span>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </aside>
  );
}
