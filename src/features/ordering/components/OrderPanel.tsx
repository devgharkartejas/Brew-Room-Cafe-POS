import { useState } from 'react';
import {
  CheckCircle2,
  ChefHat,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Coffee,
  Minus,
  MoreVertical,
  PencilLine,
  Plus,
  QrCode,
  ShoppingCart,
  Split,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import type {
  CartItem,
  GuestSession,
  InstructionScope,
  PlacedOrder,
} from '@/features/ordering/hooks/useGuestOrderState';
import type { OrderStatus } from '@/shared/types/pos';
import { formatINR } from '@/shared/utils/currency';

interface OrderPanelProps {
  session: GuestSession;
  cart: CartItem[];
  cartItemCount: number;
  cartSubtotalPaise: number;
  cartTaxPaise: number;
  cartTotalPaise: number;
  orders: PlacedOrder[];
  billSubtotalPaise: number;
  billTaxPaise: number;
  billTotalPaise: number;
  isGstEnabled: boolean;
  taxRate: number;
  instructionScope: InstructionScope;
  orderInstructions: string;
  activeTab: 'cart' | 'track';
  onTabChange: (tab: 'cart' | 'track') => void;
  onChangeInstructionScope: (scope: InstructionScope) => void;
  onChangeOrderInstructions: (value: string) => void;
  onToggleGroupOrder: () => void;
  onUpdateCartQuantity: (cartItemId: string, delta: number) => void;
  onRemoveFromCart: (cartItemId: string) => void;
  onClearCart: () => void;
  onPlaceOrder: () => void;
  onCancelOrder: (orderId: string) => void;
  onAdvanceMockStatus: (orderId: string) => void;
  onOpenSplitBill: () => void;
}

const STATUS_BADGE_MAP: Record<
  OrderStatus,
  { label: string; className: string; icon: typeof Clock }
> = {
  placed: {
    label: 'Placed · Awaiting Staff',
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
  cart,
  cartItemCount,
  cartSubtotalPaise,
  cartTaxPaise,
  cartTotalPaise,
  orders,
  billSubtotalPaise,
  billTaxPaise,
  billTotalPaise,
  isGstEnabled,
  taxRate,
  instructionScope,
  orderInstructions,
  activeTab,
  onTabChange,
  onChangeInstructionScope,
  onChangeOrderInstructions,
  onToggleGroupOrder,
  onUpdateCartQuantity,
  onRemoveFromCart,
  onClearCart,
  onPlaceOrder,
  onCancelOrder,
  onAdvanceMockStatus,
  onOpenSplitBill,
}: OrderPanelProps) {
  const [instructionsOpen, setInstructionsOpen] = useState(true);
  const [openMenuItemId, setOpenMenuItemId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const taxPercentLabel = Math.round(taxRate * 100);

  const handlePlaceOrder = () => {
    onPlaceOrder();
    onTabChange('track');
  };

  return (
    <aside
      className="rounded-panel border border-border-subtle bg-surface shadow-card overflow-hidden"
      aria-label="Your Order panel"
    >
      {/* Panel Header */}
      <div className="border-b border-border-subtle px-5 pt-5 pb-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-espresso">
            {activeTab === 'cart' ? `Your Order (${cartItemCount})` : `My Order (${orders.length})`}
          </h2>

          {activeTab === 'cart' ? (
            <button
              type="button"
              disabled={cart.length === 0}
              onClick={onClearCart}
              className="inline-flex items-center gap-1 text-xs font-semibold text-ink-secondary hover:text-danger disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              Clear
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onTabChange('cart')}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Back to Cart
            </button>
          )}
        </div>

        {/* Group Order & Split Bill quick pills */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleGroupOrder}
            className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
              session.isGroupOrder
                ? 'border-primary-border bg-primary-soft text-primary'
                : 'border-border-default bg-surface-subtle text-ink-secondary hover:bg-surface-muted'
            }`}
          >
            <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{session.isGroupOrder ? 'Group Order On' : 'Group Order'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSplitBill}
            disabled={billTotalPaise <= 0 && cartTotalPaise <= 0}
            className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-border-default bg-surface px-3 text-xs font-semibold text-espresso hover:bg-surface-subtle disabled:opacity-40"
          >
            <Split className="h-3.5 w-3.5 text-matcha" strokeWidth={1.75} />
            <span>Split Bill</span>
          </button>

          {orders.length > 0 && (
            <button
              type="button"
              onClick={() => onTabChange(activeTab === 'cart' ? 'track' : 'cart')}
              className="ml-auto text-xs font-semibold text-primary hover:underline"
            >
              {activeTab === 'cart' ? `Track (${orders.length})` : 'View Cart'}
            </button>
          )}
        </div>
      </div>

      {activeTab === 'cart' ? (
        <div className="space-y-4 p-5">
          {cart.length === 0 ? (
            <div className="py-8 text-center">
              <ShoppingCart className="mx-auto h-9 w-9 text-ink-muted" strokeWidth={1.5} />
              <p className="mt-2.5 text-sm font-semibold text-espresso">Your order is empty</p>
              <p className="mt-1 text-xs text-ink-secondary">
                Tap + Add on any drink or kitchen plate to start.
              </p>
            </div>
          ) : (
            <ul className="space-y-3.5">
              {cart.map((item) => {
                const imgFailed = failedImages.includes(item.menuItem.id);
                const showActions = openMenuItemId === item.cartItemId;

                return (
                  <li key={item.cartItemId} className="relative flex items-start gap-3">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-border-subtle bg-surface-subtle">
                      {item.menuItem.imageUrl && !imgFailed ? (
                        <img
                          src={item.menuItem.imageUrl}
                          alt={item.menuItem.name}
                          onError={() =>
                            setFailedImages((prev) => [...prev, item.menuItem.id])
                          }
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Coffee className="h-4 w-4 text-matcha" strokeWidth={1.75} />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-espresso">
                          {item.menuItem.name}
                        </p>
                        <span className="price shrink-0 text-sm text-espresso">
                          {formatINR(item.unitTotalPaise * item.quantity)}
                        </span>
                      </div>

                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="truncate text-xs text-ink-secondary">
                          {item.selectedModifiers.length > 0
                            ? item.selectedModifiers.map((m) => m.optionLabel).join(' · ')
                            : 'Standard'}
                        </p>

                        <div className="flex items-center gap-1">
                          <div className="inline-flex items-center rounded-full border border-border-subtle bg-surface-subtle px-1 py-0.5">
                            <button
                              type="button"
                              onClick={() => onUpdateCartQuantity(item.cartItemId, -1)}
                              aria-label={`Decrease quantity of ${item.menuItem.name}`}
                              className="inline-flex h-6 w-6 items-center justify-center rounded-full text-espresso hover:bg-surface"
                            >
                              <Minus className="h-3 w-3" strokeWidth={2} />
                            </button>
                            <span className="price min-w-5 text-center text-xs text-espresso">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateCartQuantity(item.cartItemId, 1)}
                              aria-label={`Increase quantity of ${item.menuItem.name}`}
                              className="inline-flex h-6 w-6 items-center justify-center rounded-full text-espresso hover:bg-surface"
                            >
                              <Plus className="h-3 w-3" strokeWidth={2} />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setOpenMenuItemId(showActions ? null : item.cartItemId)
                            }
                            aria-label={`More options for ${item.menuItem.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-ink-muted hover:bg-surface-subtle hover:text-espresso"
                          >
                            <MoreVertical className="h-4 w-4" strokeWidth={1.75} />
                          </button>
                        </div>
                      </div>

                      {item.note && (
                        <p className="mt-1 text-[11px] italic text-ink-muted">
                          Note: {item.note}
                        </p>
                      )}

                      {showActions && (
                        <div className="mt-1.5 flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              onRemoveFromCart(item.cartItemId);
                              setOpenMenuItemId(null);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-danger-soft px-2.5 py-1 text-[11px] font-semibold text-danger"
                          >
                            <Trash2 className="h-3 w-3" strokeWidth={1.75} />
                            Remove item
                          </button>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Collapsible Instructions Box */}
          <div className="border-t border-border-subtle pt-3.5">
            <button
              type="button"
              onClick={() => setInstructionsOpen((prev) => !prev)}
              className="flex w-full items-center justify-between text-sm font-semibold text-espresso"
            >
              <span className="inline-flex items-center gap-2">
                <PencilLine className="h-4 w-4 text-ink-secondary" strokeWidth={1.75} />
                Instructions
              </span>
              {instructionsOpen ? (
                <ChevronUp className="h-4 w-4 text-ink-secondary" strokeWidth={1.75} />
              ) : (
                <ChevronDown className="h-4 w-4 text-ink-secondary" strokeWidth={1.75} />
              )}
            </button>

            {instructionsOpen && (
              <div className="mt-3 space-y-2.5">
                <div className="grid grid-cols-2 gap-1.5 rounded-full bg-surface-subtle p-1">
                  <button
                    type="button"
                    onClick={() => onChangeInstructionScope('item')}
                    className={`min-h-8 rounded-full px-2.5 text-[11px] font-semibold transition-colors ${
                      instructionScope === 'item'
                        ? 'bg-primary text-white shadow-xs'
                        : 'text-ink-secondary hover:text-espresso'
                    }`}
                  >
                    For Individual Items
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeInstructionScope('order')}
                    className={`min-h-8 rounded-full px-2.5 text-[11px] font-semibold transition-colors ${
                      instructionScope === 'order'
                        ? 'bg-primary text-white shadow-xs'
                        : 'text-ink-secondary hover:text-espresso'
                    }`}
                  >
                    For Entire Order
                  </button>
                </div>

                <div className="relative">
                  <textarea
                    rows={2}
                    maxLength={120}
                    value={orderInstructions}
                    onChange={(e) => onChangeOrderInstructions(e.target.value)}
                    placeholder="e.g. No onion, extra cheese, less spicy..."
                    aria-label="Order instructions"
                    className="w-full resize-none rounded-control border border-border-subtle bg-surface-subtle px-3 py-2 text-xs text-ink-primary placeholder:text-ink-muted"
                  />
                  <span className="price pointer-events-none absolute right-2.5 bottom-2 text-[10px] font-medium text-ink-muted">
                    {orderInstructions.length}/120
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Bill Summary & CTA */}
          <div className="space-y-2 border-t border-border-subtle pt-3.5 text-sm">
            <div className="flex justify-between text-ink-secondary">
              <span>Subtotal</span>
              <span className="price text-espresso">{formatINR(cartSubtotalPaise)}</span>
            </div>
            {isGstEnabled && (
              <div className="flex justify-between text-ink-secondary">
                <span>Taxes ({taxPercentLabel}%)</span>
                <span className="price text-espresso">{formatINR(cartTaxPaise)}</span>
              </div>
            )}
            <div className="flex items-baseline justify-between border-t border-border-subtle pt-2.5">
              <span className="font-display text-lg font-bold text-espresso">Total</span>
              <span className="price text-xl text-espresso">{formatINR(cartTotalPaise)}</span>
            </div>

            <button
              type="button"
              disabled={cart.length === 0}
              onClick={handlePlaceOrder}
              className="cafe-primary mt-2 w-full justify-between px-5"
            >
              <span className="inline-flex items-center gap-2">
                <ShoppingCart className="h-4 w-4" strokeWidth={1.75} />
                <span>Place Order • {formatINR(cartTotalPaise)}</span>
              </span>
              <ChevronRight className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 p-5">
          {orders.length === 0 ? (
            <div className="py-8 text-center">
              <Clock className="mx-auto h-9 w-9 text-ink-muted" strokeWidth={1.5} />
              <p className="mt-2.5 text-sm font-semibold text-espresso">No orders placed yet</p>
              <p className="mt-1 text-xs text-ink-secondary">
                Place your first order from the cart to track kitchen progress live.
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
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                        >
                          <BadgeIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
                          {badge.label}
                        </span>
                      </div>

                      <ul className="mt-2 space-y-1 text-xs text-ink-secondary">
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

                      {order.orderNote && (
                        <p className="mt-1.5 text-[11px] italic text-ink-muted">
                          Order Note: {order.orderNote}
                        </p>
                      )}

                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-2">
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
                            className="rounded-full border border-border-default bg-surface px-2.5 py-1 text-[11px] font-semibold text-matcha hover:bg-primary-soft"
                          >
                            Simulate Next Stage
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-1.5 rounded-card border border-border-subtle bg-surface-subtle p-3.5 text-sm">
                <div className="flex justify-between text-ink-secondary">
                  <span>Bill Subtotal</span>
                  <span className="price text-espresso">{formatINR(billSubtotalPaise)}</span>
                </div>
                {isGstEnabled && (
                  <div className="flex justify-between text-ink-secondary">
                    <span>Taxes ({taxPercentLabel}%)</span>
                    <span className="price text-espresso">{formatINR(billTaxPaise)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-border-subtle pt-2 font-bold text-espresso">
                  <span>Bill Total</span>
                  <span className="price text-base">{formatINR(billTotalPaise)}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-control border border-primary-border bg-primary-soft/60 p-3 text-xs text-ink-secondary">
                <QrCode className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={1.75} />
                <span>
                  Settle via <strong>Cash</strong> or <strong>Cafe UPI QR</strong>. Staff verifies
                  receipt before marking your bill paid.
                </span>
              </div>
            </>
          )}
        </div>
      )}
    </aside>
  );
}
