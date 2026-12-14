import { useEffect, useMemo, useState } from 'react';
import { Users, X } from 'lucide-react';
import type { CartItem, SplitMode } from '@/shared/types/pos';
import { formatINR } from '@/shared/utils/currency';

interface SplitBillModalProps {
  isOpen: boolean;
  items: CartItem[];
  totalPaise: number;
  onClose: () => void;
}

/**
 * Splits `totalPaise` across `count` people with deterministic 1-paise remainder
 * allocation so the sum of all shares always equals `totalPaise`.
 */
function computeEqualShares(totalPaise: number, count: number): number[] {
  const safeCount = Math.max(2, count);
  const base = Math.floor(totalPaise / safeCount);
  const remainder = totalPaise % safeCount;
  return Array.from({ length: safeCount }, (_, idx) =>
    idx < remainder ? base + 1 : base
  );
}

export function SplitBillModal({
  isOpen,
  items,
  totalPaise,
  onClose,
}: SplitBillModalProps) {
  const [mode, setMode] = useState<SplitMode>('equal');
  const [peopleCount, setPeopleCount] = useState(2);
  const [itemOwners, setItemOwners] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const equalShares = useMemo(
    () => computeEqualShares(totalPaise, peopleCount),
    [totalPaise, peopleCount]
  );

  const byItemShares = useMemo(() => {
    const rawSubtotals = Array.from({ length: peopleCount }, () => 0);
    for (const item of items) {
      const ownerIdx = Math.min(itemOwners[item.lineId] ?? 0, peopleCount - 1);
      rawSubtotals[ownerIdx] += item.unitPricePaise * item.quantity;
    }

    const subtotalSum = rawSubtotals.reduce((a, b) => a + b, 0);
    if (subtotalSum <= 0) {
      return computeEqualShares(totalPaise, peopleCount);
    }

    // Proportional tax/total allocation with deterministic remainder
    const allocated = rawSubtotals.map((sub) =>
      Math.floor((sub * totalPaise) / subtotalSum)
    );
    let diff = totalPaise - allocated.reduce((a, b) => a + b, 0);
    for (let i = 0; i < allocated.length && diff > 0; i += 1) {
      allocated[i] += 1;
      diff -= 1;
    }
    return allocated;
  }, [items, itemOwners, peopleCount, totalPaise]);

  if (!isOpen) return null;

  const activeShares = mode === 'by_item' ? byItemShares : equalShares;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="split-bill-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-[var(--color-scrim)] backdrop-blur-[2px]"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-panel border border-border-subtle bg-surface shadow-drawer">
        <div className="flex items-center justify-between border-b border-border-subtle p-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft text-primary">
              <Users className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div>
              <h2
                id="split-bill-title"
                className="font-display text-lg font-bold text-espresso"
              >
                Split the Bill
              </h2>
              <p className="text-xs text-ink-secondary">
                Total to split:{' '}
                <span className="price text-espresso">{formatINR(totalPaise)}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close split bill modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle text-ink-secondary hover:bg-surface-subtle hover:text-espresso"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Split mode switch */}
          <div className="grid grid-cols-2 gap-2 rounded-control bg-surface-subtle p-1">
            <button
              type="button"
              onClick={() => setMode('equal')}
              className={`min-h-9 rounded-[8px] text-xs font-semibold transition-colors ${
                mode === 'equal'
                  ? 'bg-surface text-espresso shadow-xs'
                  : 'text-ink-secondary hover:text-espresso'
              }`}
            >
              Split Equally
            </button>
            <button
              type="button"
              onClick={() => setMode('by_item')}
              className={`min-h-9 rounded-[8px] text-xs font-semibold transition-colors ${
                mode === 'by_item'
                  ? 'bg-surface text-espresso shadow-xs'
                  : 'text-ink-secondary hover:text-espresso'
              }`}
            >
              By Item
            </button>
          </div>

          {/* People count */}
          <div className="flex items-center justify-between rounded-control border border-border-subtle px-3.5 py-2.5">
            <span className="text-sm font-medium text-ink-primary">
              Number of Friends
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPeopleCount((c) => Math.max(2, c - 1))}
                className="h-7 w-7 rounded-full border border-border-default text-sm font-semibold text-espresso hover:bg-surface-subtle"
              >
                −
              </button>
              <span className="price w-6 text-center text-sm text-espresso">
                {peopleCount}
              </span>
              <button
                type="button"
                onClick={() => setPeopleCount((c) => Math.min(8, c + 1))}
                className="h-7 w-7 rounded-full border border-border-default text-sm font-semibold text-espresso hover:bg-surface-subtle"
              >
                +
              </button>
            </div>
          </div>

          {/* Assign items when in By Item mode */}
          {mode === 'by_item' && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-ink-secondary">
                Assign each item to a friend:
              </p>
              {items.map((item) => {
                const ownerIdx = Math.min(
                  itemOwners[item.lineId] ?? 0,
                  peopleCount - 1
                );
                return (
                  <div
                    key={item.lineId}
                    className="flex items-center justify-between gap-2 rounded-control border border-border-subtle px-3 py-2 text-xs"
                  >
                    <span className="min-w-0 truncate font-medium text-espresso">
                      {item.quantity}× {item.name}
                    </span>
                    <select
                      aria-label={`Assign ${item.name}`}
                      value={ownerIdx}
                      onChange={(e) =>
                        setItemOwners((prev) => ({
                          ...prev,
                          [item.lineId]: Number(e.target.value),
                        }))
                      }
                      className="rounded border border-control-border/60 bg-surface px-2 py-1 text-xs font-medium text-espresso"
                    >
                      {Array.from({ length: peopleCount }, (_, idx) => (
                        <option key={idx} value={idx}>
                          Friend {idx + 1}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          )}

          {/* Share breakdown */}
          <div className="space-y-2 rounded-card border border-border-subtle bg-surface-subtle/50 p-3.5">
            <p className="text-xs font-semibold text-ink-secondary">
              Share Breakdown (exact paise rounding)
            </p>
            {activeShares.map((sharePaise, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between text-sm text-espresso"
              >
                <span>Friend {idx + 1}</span>
                <span className="price">{formatINR(sharePaise)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-border-subtle p-4">
          <button
            type="button"
            onClick={onClose}
            className="cafe-primary w-full rounded-full text-sm"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
