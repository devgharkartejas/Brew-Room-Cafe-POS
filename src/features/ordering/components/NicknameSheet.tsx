import { useState, type FormEvent } from 'react';
import { Coffee, MapPin, ShoppingBag, X } from 'lucide-react';
import type { CafeTable, OrderType } from '@/shared/types/pos';

interface NicknameSheetProps {
  isOpen: boolean;
  initialNickname: string;
  initialOrderType: OrderType;
  initialTableId: string | null;
  tables: CafeTable[];
  onClose: () => void;
  onConfirm: (input: { nickname: string; orderType: OrderType; tableId: string | null }) => void;
}

export function NicknameSheet({
  isOpen,
  initialNickname,
  initialOrderType,
  initialTableId,
  tables,
  onClose,
  onConfirm,
}: NicknameSheetProps) {
  const [nickname, setNickname] = useState(initialNickname);
  const [orderType, setOrderType] = useState<OrderType>(initialOrderType);
  const [tableId, setTableId] = useState<string>(initialTableId ?? tables[0]?.id ?? '');

  if (!isOpen) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onConfirm({
      nickname: nickname.trim() || 'Guest',
      orderType,
      tableId: orderType === 'dine_in' ? tableId || tables[0]?.id || null : null,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
      style={{ backgroundColor: 'var(--color-scrim)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="nickname-sheet-title"
    >
      <div className="cafe-card w-full max-w-md rounded-t-[20px] rounded-b-none p-6 sm:rounded-panel">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-control bg-primary-soft text-primary">
              <Coffee className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <h2 id="nickname-sheet-title" className="text-xl font-bold text-espresso">
                Join Your Table Bill
              </h2>
              <p className="text-xs text-ink-secondary">
                No account or phone number needed—just a nickname.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close table setup"
            className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-border-subtle text-ink-secondary hover:bg-surface-subtle"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="guest-nickname" className="block text-sm font-semibold text-espresso">
              Your Nickname
            </label>
            <input
              id="guest-nickname"
              type="text"
              maxLength={24}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="e.g. Aarav"
              className="mt-1.5 min-h-11 w-full rounded-control border border-control-border bg-surface px-3.5 text-sm text-ink-primary placeholder:text-ink-muted"
              required
            />
          </div>

          <div>
            <span className="block text-sm font-semibold text-espresso">Order Mode</span>
            <div className="mt-1.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setOrderType('dine_in')}
                className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-control border px-3 text-sm font-semibold transition-colors ${
                  orderType === 'dine_in'
                    ? 'border-primary-border bg-primary-soft text-primary'
                    : 'border-border-default bg-surface text-ink-secondary hover:bg-surface-subtle'
                }`}
              >
                <MapPin className="h-4 w-4" strokeWidth={1.75} />
                Dine-In
              </button>
              <button
                type="button"
                onClick={() => setOrderType('takeaway')}
                className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-control border px-3 text-sm font-semibold transition-colors ${
                  orderType === 'takeaway'
                    ? 'border-primary-border bg-primary-soft text-primary'
                    : 'border-border-default bg-surface text-ink-secondary hover:bg-surface-subtle'
                }`}
              >
                <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
                Takeaway
              </button>
            </div>
          </div>

          {orderType === 'dine_in' && (
            <div>
              <label htmlFor="guest-table" className="block text-sm font-semibold text-espresso">
                Select Table
              </label>
              <select
                id="guest-table"
                value={tableId}
                onChange={(e) => setTableId(e.target.value)}
                className="mt-1.5 min-h-11 w-full rounded-control border border-control-border bg-surface px-3.5 text-sm text-ink-primary"
              >
                {tables.map((table) => (
                  <option key={table.id} value={table.id}>
                    {table.code} · {table.area} ({table.capacity} seats)
                  </option>
                ))}
              </select>
            </div>
          )}

          <button type="submit" className="cafe-primary w-full">
            Start Ordering
          </button>
        </form>
      </div>
    </div>
  );
}
