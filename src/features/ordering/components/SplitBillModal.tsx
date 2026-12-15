import { useMemo, useState } from 'react';
import { CheckCircle2, Split, Users, X } from 'lucide-react';
import type { CartItem, PlacedOrder } from '@/features/ordering/hooks/useGuestOrderState';
import {
  splitByItems,
  splitEqually,
  validateCustomSplit,
} from '@/features/ordering/utils/splitBill';
import { formatINR } from '@/shared/utils/currency';

interface SplitBillModalProps {
  isOpen: boolean;
  billTotalPaise: number;
  cartTotalPaise: number;
  activeOrders: PlacedOrder[];
  cart: CartItem[];
  onClose: () => void;
}

type SplitMode = 'equal' | 'items' | 'custom';

export function SplitBillModal({
  isOpen,
  billTotalPaise,
  cartTotalPaise,
  activeOrders,
  cart,
  onClose,
}: SplitBillModalProps) {
  const effectiveTotalPaise = billTotalPaise > 0 ? billTotalPaise : cartTotalPaise;
  const [mode, setMode] = useState<SplitMode>('equal');
  const [peopleCount, setPeopleCount] = useState(2);
  const [paidShareIds, setPaidShareIds] = useState<string[]>([]);
  const [itemAssignments, setItemAssignments] = useState<Record<string, number>>({});
  const [customRupees, setCustomRupees] = useState<string[]>(['', '']);

  const flatItems = useMemo(() => {
    if (activeOrders.length > 0) {
      return activeOrders.flatMap((order) =>
        order.items.map((line) => ({
          id: line.id,
          name: `${line.quantity}× ${line.name}`,
          lineSubtotalPaise: line.lineTotalPaise,
        }))
      );
    }
    return cart.map((entry) => ({
      id: entry.cartItemId,
      name: `${entry.quantity}× ${entry.menuItem.name}`,
      lineSubtotalPaise: entry.unitTotalPaise * entry.quantity,
    }));
  }, [activeOrders, cart]);

  const guestLabels = useMemo(
    () => Array.from({ length: peopleCount }, (_, idx) => `Guest ${idx + 1}`),
    [peopleCount]
  );

  const equalShares = useMemo(
    () => splitEqually(effectiveTotalPaise, peopleCount, guestLabels),
    [effectiveTotalPaise, peopleCount, guestLabels]
  );

  const itemShares = useMemo(
    () => splitByItems(flatItems, itemAssignments, effectiveTotalPaise, guestLabels),
    [flatItems, itemAssignments, effectiveTotalPaise, guestLabels]
  );

  const customShares = useMemo(
    () =>
      guestLabels.map((label, idx) => {
        const parsed = Number.parseFloat(customRupees[idx] ?? '0');
        const paise = Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed * 100) : 0;
        return { id: `share-${idx + 1}`, label, amountPaise: paise };
      }),
    [customRupees, guestLabels]
  );

  const customValidation = useMemo(
    () => validateCustomSplit(effectiveTotalPaise, customShares),
    [effectiveTotalPaise, customShares]
  );

  if (!isOpen) return null;

  const displayedShares =
    mode === 'equal' ? equalShares : mode === 'items' ? itemShares : customShares;

  const handlePeopleChange = (nextCount: number) => {
    const clamped = Math.max(2, Math.min(8, nextCount));
    setPeopleCount(clamped);
    setCustomRupees((prev) =>
      Array.from({ length: clamped }, (_, idx) => prev[idx] ?? '')
    );
    setPaidShareIds([]);
  };

  const togglePaid = (shareId: string) => {
    setPaidShareIds((prev) =>
      prev.includes(shareId) ? prev.filter((id) => id !== shareId) : [...prev, shareId]
    );
  };

  const settledPaise = displayedShares
    .filter((share) => paidShareIds.includes(share.id))
    .reduce((sum, share) => sum + share.amountPaise, 0);
  const remainingPaise = Math.max(0, effectiveTotalPaise - settledPaise);

  return (
    <div
      id="group-split"
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
      style={{ backgroundColor: 'var(--color-scrim)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="split-bill-title"
    >
      <div className="cafe-card flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-t-[24px] rounded-b-none sm:rounded-panel">
        <div className="flex items-center justify-between border-b border-border-subtle px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-soft text-primary">
              <Split className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <h2 id="split-bill-title" className="text-xl font-bold text-espresso">
                Group &amp; Split Bill
              </h2>
              <p className="text-xs text-ink-secondary">
                {billTotalPaise > 0 ? 'Bill Total:' : 'Cart Estimate:'}{' '}
                <span className="price text-espresso">{formatINR(effectiveTotalPaise)}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close split bill modal"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border-subtle text-ink-secondary hover:bg-surface-subtle"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-espresso">
              <Users className="h-4 w-4 text-matcha" strokeWidth={1.75} />
              <span>Guests</span>
            </div>
            <div className="inline-flex items-center gap-2">
              {[2, 3, 4, 5, 6].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => handlePeopleChange(count)}
                  className={`h-10 w-10 rounded-full border text-sm font-semibold ${
                    peopleCount === count
                      ? 'border-primary-border bg-primary-soft text-primary'
                      : 'border-border-default bg-surface text-ink-secondary hover:bg-surface-subtle'
                  }`}
                >
                  {count}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-full border border-border-subtle bg-surface-subtle p-1">
            {(
              [
                { id: 'equal', label: 'Equal' },
                { id: 'items', label: 'By Item' },
                { id: 'custom', label: 'Custom ₹' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`min-h-10 rounded-full text-xs font-semibold transition-colors ${
                  mode === tab.id
                    ? 'bg-primary text-white'
                    : 'text-ink-secondary hover:bg-surface'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {mode === 'items' && (
            <div className="space-y-2.5 rounded-card border border-border-subtle bg-surface-subtle/60 p-3.5">
              <p className="text-xs font-semibold text-espresso">Assign Items to Guests</p>
              {flatItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <span className="font-medium text-ink-primary">
                    {item.name} ({formatINR(item.lineSubtotalPaise)})
                  </span>
                  <select
                    aria-label={`Assign ${item.name} to guest`}
                    value={itemAssignments[item.id] ?? 0}
                    onChange={(e) =>
                      setItemAssignments((prev) => ({
                        ...prev,
                        [item.id]: Number(e.target.value),
                      }))
                    }
                    className="min-h-9 rounded-lg border border-control-border bg-surface px-2 text-xs text-ink-primary"
                  >
                    {guestLabels.map((label, idx) => (
                      <option key={label} value={idx}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}

          {mode === 'custom' && (
            <div className="space-y-2.5 rounded-card border border-border-subtle bg-surface-subtle/60 p-3.5">
              <p className="text-xs font-semibold text-espresso">Enter Custom Amounts (₹)</p>
              {guestLabels.map((label, idx) => (
                <div key={label} className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-ink-primary">{label}</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={customRupees[idx] ?? ''}
                    onChange={(e) =>
                      setCustomRupees((prev) =>
                        prev.map((val, i) => (i === idx ? e.target.value : val))
                      )
                    }
                    placeholder="0.00"
                    className="min-h-10 w-32 rounded-control border border-control-border bg-surface px-3 text-right text-sm text-ink-primary"
                  />
                </div>
              ))}
              {customValidation.error && (
                <p className="text-xs font-semibold text-danger">
                  {customValidation.error} Remaining: {formatINR(customValidation.remainingPaise)}
                </p>
              )}
            </div>
          )}

          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
              Per-Guest Share (tap to preview settled)
            </p>
            {displayedShares.map((share) => {
              const isPaid = paidShareIds.includes(share.id);
              return (
                <button
                  key={share.id}
                  type="button"
                  onClick={() => togglePaid(share.id)}
                  className={`flex min-h-12 w-full items-center justify-between rounded-control border px-4 py-2.5 text-left transition-colors ${
                    isPaid
                      ? 'border-success bg-success-soft text-success'
                      : 'border-border-subtle bg-surface text-espresso hover:bg-surface-subtle'
                  }`}
                >
                  <span className="flex items-center gap-2 text-sm font-semibold">
                    <CheckCircle2
                      className={`h-4 w-4 ${isPaid ? 'text-success' : 'text-ink-muted'}`}
                      strokeWidth={1.75}
                    />
                    {share.label}
                  </span>
                  <span className="price text-sm">{formatINR(share.amountPaise)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-border-subtle bg-surface-subtle px-6 py-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-ink-secondary">Remaining Balance</span>
            <span className="price text-base text-espresso">{formatINR(remainingPaise)}</span>
          </div>
          <p className="mt-1 text-[11px] text-ink-muted">
            1-paise rounding differences are allocated deterministically so shares always match the
            exact grand total.
          </p>
        </div>
      </div>
    </div>
  );
}
