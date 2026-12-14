import { Coffee, MapPin, ShoppingBag, Users } from 'lucide-react';
import type { GuestSession } from '@/features/ordering';
import type { Cafe, CafeTable } from '@/shared/types/pos';
import { formatINR } from '@/shared/utils/currency';

interface StorefrontHeaderProps {
  cafe: Cafe;
  session: GuestSession;
  activeTable: CafeTable | null;
  cartItemCount: number;
  cartTotalPaise: number;
  billTotalPaise: number;
  onOpenNicknameSheet: () => void;
  onOpenMobileOrderSheet: () => void;
  onOpenSplitBill: () => void;
}

export function StorefrontHeader({
  cafe,
  session,
  activeTable,
  cartItemCount,
  cartTotalPaise,
  billTotalPaise,
  onOpenNicknameSheet,
  onOpenMobileOrderSheet,
  onOpenSplitBill,
}: StorefrontHeaderProps) {
  const locationLabel =
    session.orderType === 'dine_in' && activeTable ? activeTable.code : 'Takeaway';

  return (
    <header className="sticky top-0 z-30 border-b border-border-subtle bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
            <Coffee className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-bold text-espresso">{cafe.name}</p>
            <button
              type="button"
              onClick={onOpenNicknameSheet}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-primary"
            >
              <MapPin className="h-3.5 w-3.5 text-matcha" strokeWidth={1.75} />
              <span className="truncate">
                {locationLabel} · {session.nickname} #{session.billNumber}
              </span>
            </button>
          </div>
        </div>

        <nav aria-label="Storefront sections" className="hidden items-center gap-5 md:flex">
          <a
            href="#menu-grid"
            className="text-sm font-semibold text-ink-secondary hover:text-primary"
          >
            Menu
          </a>
          <button
            type="button"
            onClick={onOpenSplitBill}
            disabled={billTotalPaise <= 0}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-secondary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Users className="h-4 w-4 text-matcha" strokeWidth={1.75} />
            Group &amp; Split
          </button>
          <button
            type="button"
            onClick={onOpenNicknameSheet}
            className="text-sm font-semibold text-ink-secondary hover:text-primary"
          >
            Switch Table
          </button>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenMobileOrderSheet}
            className="inline-flex min-h-11 items-center gap-2 rounded-control border border-primary-border bg-primary-soft px-3.5 text-sm font-semibold text-primary lg:hidden"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
            <span>{cartItemCount}</span>
            <span className="price">· {formatINR(cartTotalPaise)}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
