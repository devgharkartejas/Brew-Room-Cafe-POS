import { useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  ChevronUp,
  Copy,
  CreditCard,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Smartphone,
  Users,
  Utensils,
  Wallet,
  X,
} from 'lucide-react';
import {
  MOCK_CAFE_CONFIG,
  MOCK_TABLES,
} from '@/features/customer-menu/data/mockMenu';
import type {
  CartItem,
  MockOrderReceipt,
  OrderType,
  PaymentMethod,
} from '@/shared/types/pos';
import { formatINR } from '@/shared/utils/currency';

interface CartRailProps {
  items: CartItem[];
  itemCount: number;
  orderType: OrderType;
  onOrderTypeChange: (type: OrderType) => void;
  tableId: string;
  onTableChange: (tableId: string) => void;
  customerNickname: string;
  onNicknameChange: (nickname: string) => void;
  isGroupOrder: boolean;
  onGroupOrderToggle: (enabled: boolean) => void;
  paymentMethod: PaymentMethod;
  onPaymentMethodChange: (method: PaymentMethod) => void;
  subtotalPaise: number;
  taxPaise: number;
  totalPaise: number;
  onUpdateQuantity: (lineId: string, delta: number) => void;
  onRemoveItem: (lineId: string) => void;
  onOpenSplitBill: () => void;
  onPlaceOrder: () => void;
  lastReceipt: MockOrderReceipt | null;
  onDismissReceipt: () => void;
  isDrawerOpen: boolean;
  onCloseDrawer: () => void;
  onOpenDrawer: () => void;
}

export function CartRail({
  items,
  itemCount,
  orderType,
  onOrderTypeChange,
  tableId,
  onTableChange,
  customerNickname,
  onNicknameChange,
  isGroupOrder,
  onGroupOrderToggle,
  paymentMethod,
  onPaymentMethodChange,
  subtotalPaise,
  taxPaise,
  totalPaise,
  onUpdateQuantity,
  onRemoveItem,
  onOpenSplitBill,
  onPlaceOrder,
  lastReceipt,
  onDismissReceipt,
  isDrawerOpen,
  onCloseDrawer,
  onOpenDrawer,
}: CartRailProps) {
  const [copiedInvite, setCopiedInvite] = useState(false);

  const handleCopyGroupLink = () => {
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2000);
  };

  const cartBody = (
    <div className="flex h-full flex-col bg-surface">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
        <h2 className="font-display text-xl font-bold text-espresso">
          Your Order (<span className="price">{itemCount}</span>)
        </h2>
        <button
          type="button"
          onClick={onCloseDrawer}
          aria-label="Close order panel"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-secondary hover:bg-surface-subtle 2xl:hidden"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
        <ChevronUp
          className="hidden h-4 w-4 text-ink-muted 2xl:block"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </div>

      {/* Scrollable content */}
      <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {/* Mock placed receipt state */}
        {lastReceipt && (
          <div
            role="status"
            className="rounded-card border border-success/30 bg-success-soft p-4 text-sm text-espresso"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold text-success">
                <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={2} />
                <span>Order Placed ({lastReceipt.billNumber})</span>
              </div>
              <button
                type="button"
                onClick={onDismissReceipt}
                aria-label="Dismiss receipt"
                className="text-xs font-semibold text-ink-secondary underline"
              >
                New
              </button>
            </div>
            <p className="mt-1.5 text-xs text-ink-secondary">
              Guest: <strong className="text-espresso">{lastReceipt.customerNickname}</strong> •{' '}
              {lastReceipt.tableCode ?? 'Takeaway'} •{' '}
              <span className="price font-semibold text-espresso">
                {formatINR(lastReceipt.totalPaise)}
              </span>
            </p>
            <p className="mt-1 text-[11px] text-ink-muted">
              Status: Placed (awaiting manager table verification). Pay via{' '}
              {lastReceipt.paymentMethod === 'upi' ? 'Cafe UPI QR' : 'Cash at café'}.
            </p>
          </div>
        )}

        {/* Dine-in / Takeaway segmented switch */}
        <div
          role="group"
          aria-label="Order type"
          className="grid grid-cols-2 rounded-control border border-border-subtle bg-surface-subtle/60 p-1"
        >
          <button
            type="button"
            onClick={() => onOrderTypeChange('dine_in')}
            aria-pressed={orderType === 'dine_in'}
            className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[8px] text-xs font-semibold transition-colors ${
              orderType === 'dine_in'
                ? 'bg-primary-soft text-primary'
                : 'text-ink-secondary hover:text-espresso'
            }`}
          >
            <Utensils className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Dine-in</span>
          </button>
          <button
            type="button"
            onClick={() => onOrderTypeChange('takeaway')}
            aria-pressed={orderType === 'takeaway'}
            className={`inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[8px] text-xs font-semibold transition-colors ${
              orderType === 'takeaway'
                ? 'bg-primary-soft text-primary'
                : 'text-ink-secondary hover:text-espresso'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Takeaway</span>
          </button>
        </div>

        {/* Table selector (for Dine-in) & Nickname */}
        <div className="space-y-2.5 border-b border-border-subtle pb-4">
          {orderType === 'dine_in' && (
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="cart-table-select"
                className="text-xs font-medium text-ink-secondary"
              >
                Table Number
              </label>
              <select
                id="cart-table-select"
                value={tableId}
                onChange={(e) => onTableChange(e.target.value)}
                className="h-9 rounded-control border border-border-default bg-surface px-2.5 text-xs font-semibold text-espresso"
              >
                {MOCK_TABLES.map((tbl) => (
                  <option key={tbl.id} value={tbl.id}>
                    {tbl.code}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="guest-nickname"
              className="text-xs font-medium text-ink-secondary"
            >
              Your Nickname
            </label>
            <input
              id="guest-nickname"
              type="text"
              maxLength={32}
              value={customerNickname}
              onChange={(e) => onNicknameChange(e.target.value)}
              placeholder="e.g., Aarav"
              className="h-9 w-36 rounded-control border border-border-default bg-surface px-2.5 text-xs font-semibold text-espresso placeholder:text-ink-muted"
            />
          </div>
        </div>

        {/* Group Order toggle */}
        <div className="border-b border-border-subtle pb-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Users
                className="mt-0.5 h-4 w-4 shrink-0 text-espresso"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-semibold text-espresso">Group Order</p>
                <p className="text-[11px] text-ink-muted">
                  Order together, one shared cart.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isGroupOrder}
              aria-label="Toggle group order"
              onClick={() => onGroupOrderToggle(!isGroupOrder)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                isGroupOrder ? 'bg-primary' : 'bg-surface-muted'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isGroupOrder ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {isGroupOrder && (
            <div className="mt-2.5 flex items-center justify-between rounded-control bg-surface-subtle px-3 py-2 text-[11px]">
              <span className="truncate font-medium text-ink-secondary">
                Invite friends to this table cart
              </span>
              <button
                type="button"
                onClick={handleCopyGroupLink}
                className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary hover:text-primary-hover"
              >
                <Copy className="h-3 w-3" strokeWidth={1.75} />
                <span>{copiedInvite ? 'Copied!' : 'Copy Link'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Cart items */}
        {items.length === 0 ? (
          <div className="rounded-card border border-dashed border-border-default p-6 text-center">
            <p className="text-sm font-semibold text-espresso">Your bag is empty</p>
            <p className="mt-1 text-xs text-ink-muted">
              Add coffee, matcha, or kitchen plates from the menu.
            </p>
          </div>
        ) : (
          <ul className="space-y-3" aria-label="Cart items">
            {items.map((line) => (
              <li
                key={line.lineId}
                className="flex items-start gap-3 border-b border-border-subtle pb-3 last:border-b-0 last:pb-0"
              >
                <img
                  src={line.imageUrl}
                  alt={line.name}
                  className="h-14 w-14 shrink-0 rounded-control object-cover"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-xs font-semibold text-espresso">
                      {line.name}
                    </p>
                    <span className="price shrink-0 text-xs text-espresso">
                      {formatINR(line.unitPricePaise * line.quantity)}
                    </span>
                  </div>

                  {line.modifierSummary && (
                    <p className="mt-0.5 text-[11px] leading-snug text-ink-muted">
                      {line.modifierSummary}
                    </p>
                  )}
                  {line.notes && (
                    <p className="mt-0.5 text-[11px] italic text-ink-secondary">
                      Note: {line.notes}
                    </p>
                  )}

                  <div className="mt-2 flex items-center justify-end gap-2">
                    <div className="inline-flex items-center rounded-full border border-border-default bg-surface px-1.5 py-0.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(line.lineId, -1)}
                        aria-label={`Decrease quantity of ${line.name}`}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-full text-espresso hover:bg-surface-subtle"
                      >
                        <Minus className="h-3 w-3" strokeWidth={2} />
                      </button>
                      <span className="price w-6 text-center text-xs text-espresso">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(line.lineId, 1)}
                        aria-label={`Increase quantity of ${line.name}`}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-full text-espresso hover:bg-surface-subtle"
                      >
                        <Plus className="h-3 w-3" strokeWidth={2} />
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveItem(line.lineId)}
                  aria-label={`Remove ${line.name} from order`}
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-surface-subtle hover:text-danger"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Split the Bill CTA */}
        {items.length > 0 && (
          <button
            type="button"
            onClick={onOpenSplitBill}
            className="flex w-full items-center justify-between rounded-control border border-primary-border bg-primary-soft/65 px-3.5 py-2.5 text-left transition-colors hover:bg-primary-soft"
          >
            <div className="flex items-center gap-2.5">
              <Users className="h-4 w-4 text-primary" strokeWidth={1.75} aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-primary">Split the Bill</p>
                <p className="text-[11px] text-ink-secondary">
                  Share and pay your part easily.
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-primary" strokeWidth={1.75} aria-hidden="true" />
          </button>
        )}

        {/* Totals */}
        <div className="space-y-1.5 border-t border-border-subtle pt-3 text-xs">
          <div className="flex items-center justify-between text-ink-secondary">
            <span>Subtotal</span>
            <span className="price text-ink-primary">{formatINR(subtotalPaise)}</span>
          </div>
          <div className="flex items-center justify-between text-ink-secondary">
            <span>Taxes ({MOCK_CAFE_CONFIG.taxRatePercent}%)</span>
            <span className="price text-ink-primary">{formatINR(taxPaise)}</span>
          </div>
          <div className="flex items-center justify-between border-t border-border-subtle pt-2.5 text-base font-bold text-espresso">
            <span>Total</span>
            <span className="price text-xl text-espresso">
              {formatINR(totalPaise)}
            </span>
          </div>
        </div>

        {/* Pay with (v1 scope: UPI at café / Cash at café — no raw card forms) */}
        <fieldset className="space-y-2 border-t border-border-subtle pt-3">
          <legend className="text-xs font-semibold text-espresso">Pay with</legend>

          <label
            className={`flex cursor-pointer items-center justify-between rounded-control border px-3 py-2 text-xs transition-colors ${
              paymentMethod === 'upi'
                ? 'border-primary bg-primary-soft/35 text-espresso'
                : 'border-border-subtle bg-surface'
            }`}
          >
            <span className="flex items-center gap-2">
              <input
                type="radio"
                name="payment-method"
                checked={paymentMethod === 'upi'}
                onChange={() => onPaymentMethodChange('upi')}
                className="h-3.5 w-3.5 accent-primary"
              />
              <span className="font-medium">UPI (Cafe QR at counter / table)</span>
            </span>
            <Smartphone className="h-4 w-4 text-ink-secondary" strokeWidth={1.75} aria-hidden="true" />
          </label>

          <label
            className={`flex cursor-pointer items-center justify-between rounded-control border px-3 py-2 text-xs transition-colors ${
              paymentMethod === 'cash'
                ? 'border-primary bg-primary-soft/35 text-espresso'
                : 'border-border-subtle bg-surface'
            }`}
          >
            <span className="flex items-center gap-2">
              <input
                type="radio"
                name="payment-method"
                checked={paymentMethod === 'cash'}
                onChange={() => onPaymentMethodChange('cash')}
                className="h-3.5 w-3.5 accent-primary"
              />
              <span className="font-medium">Cash (at café)</span>
            </span>
            <Wallet className="h-4 w-4 text-ink-secondary" strokeWidth={1.75} aria-hidden="true" />
          </label>

          <p className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <CreditCard className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Staff confirms UPI/cash settlement at the counter.</span>
          </p>
        </fieldset>
      </div>

      {/* Sticky checkout button */}
      <div className="border-t border-border-subtle bg-surface p-4">
        <button
          type="button"
          disabled={items.length === 0}
          onClick={onPlaceOrder}
          className="cafe-primary w-full rounded-control text-sm"
        >
          <Lock className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Place Order</span>
          {items.length > 0 && (
            <span className="price">— {formatINR(totalPaise)}</span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Persistent desktop right rail (>= 1440px / 2xl) */}
      <aside
        aria-label="Your order"
        className="sticky top-[72px] hidden h-[calc(100vh-72px)] w-[360px] shrink-0 border-l border-border-subtle shadow-drawer 2xl:block"
      >
        {cartBody}
      </aside>

      {/* Slide-over drawer for < 1440px */}
      {isDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Your order drawer"
          className="fixed inset-0 z-40 flex justify-end 2xl:hidden"
        >
          <div
            aria-hidden="true"
            onClick={onCloseDrawer}
            className="fixed inset-0 bg-[var(--color-scrim)] backdrop-blur-[2px]"
          />
          <div className="relative z-10 h-full w-full max-w-sm border-l border-border-subtle bg-surface shadow-drawer">
            {cartBody}
          </div>
        </div>
      )}

      {/* Mobile sticky summary bar (< 768px) */}
      {itemCount > 0 && !isDrawerOpen && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border-subtle bg-surface/95 p-3 shadow-drawer backdrop-blur-sm md:hidden">
          <button
            type="button"
            onClick={onOpenDrawer}
            className="cafe-primary w-full justify-between rounded-control text-sm"
          >
            <span>
              View Order (<span className="price">{itemCount}</span>)
            </span>
            <span className="price">{formatINR(totalPaise)}</span>
          </button>
        </div>
      )}
    </>
  );
}
