import { Clock, QrCode, Sparkles } from 'lucide-react';
import type { GuestSession } from '@/features/ordering';
import type { Cafe, CafeTable } from '@/shared/types/pos';

interface CafeIntroBannerProps {
  cafe: Cafe;
  session: GuestSession;
  activeTable: CafeTable | null;
  hasConfirmedSession: boolean;
  onOpenNicknameSheet: () => void;
}

export function CafeIntroBanner({
  cafe,
  session,
  activeTable,
  hasConfirmedSession,
  onOpenNicknameSheet,
}: CafeIntroBannerProps) {
  const locationLabel =
    session.orderType === 'dine_in' && activeTable
      ? `${activeTable.code} (${activeTable.area})`
      : 'Counter Takeaway';

  return (
    <section className="cafe-card p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-matcha-soft px-2.5 py-0.5 text-xs font-semibold text-matcha">
            <QrCode className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>QR Table Ordering · No App Required</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{cafe.name}</h1>
          <p className="max-w-2xl text-sm text-ink-secondary">{cafe.tagline}</p>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2 rounded-card border border-border-subtle bg-surface-subtle p-3.5 sm:items-end">
          <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Open till 11:00 PM · Dine-in &amp; Takeaway</span>
          </div>
          <p className="text-sm font-semibold text-espresso">
            {locationLabel} · <span className="text-primary">{session.nickname}</span>
          </p>
          <button
            type="button"
            onClick={onOpenNicknameSheet}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
            {hasConfirmedSession ? 'Change Nickname or Table' : 'Confirm Nickname & Table'}
          </button>
        </div>
      </div>
    </section>
  );
}
