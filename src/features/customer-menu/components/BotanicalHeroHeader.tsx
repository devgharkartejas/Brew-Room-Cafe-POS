import { Bell, HelpCircle, Leaf, Receipt, Users, Utensils } from 'lucide-react';
import type { GuestSession } from '@/features/ordering';
import type { Cafe, CafeTable } from '@/shared/types/pos';

interface BotanicalHeroHeaderProps {
  cafe: Cafe;
  session: GuestSession;
  activeTable: CafeTable | null;
  activeOrdersCount: number;
  activeNav: 'order' | 'my-order';
  onSelectNav: (nav: 'order' | 'my-order') => void;
  onOpenNicknameSheet: () => void;
  onCallWaiter: () => void;
  onOpenHelp: () => void;
}

export function BotanicalHeroHeader({
  cafe,
  session,
  activeTable,
  activeOrdersCount,
  activeNav,
  onSelectNav,
  onOpenNicknameSheet,
  onCallWaiter,
  onOpenHelp,
}: BotanicalHeroHeaderProps) {
  const locationLabel =
    session.orderType === 'dine_in' && activeTable ? activeTable.code : 'Takeaway';

  return (
    <header className="relative overflow-hidden bg-header-dark text-white">
      {/* Subtle botanical ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 18% 20%, rgba(78, 101, 32, 0.42) 0%, transparent 55%), radial-gradient(ellipse at 82% 28%, rgba(200, 138, 43, 0.16) 0%, transparent 48%), linear-gradient(180deg, rgba(18, 24, 10, 0.45) 0%, rgba(34, 43, 20, 0.92) 100%)',
        }}
      />

      {/* Top navigation bar */}
      <div className="relative mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4E0B8]/35 bg-white/10 text-[#D4E0B8]">
            <Leaf className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div>
            <p className="font-display text-lg font-bold tracking-tight text-white">
              {cafe.name}
            </p>
            <p className="text-[10px] font-medium tracking-[0.22em] text-[#D4E0B8]/80 uppercase">
              Café &amp; Kitchen
            </p>
          </div>
        </div>

        <nav aria-label="Primary cafe navigation" className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => onSelectNav('order')}
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-colors sm:text-sm ${
              activeNav === 'order'
                ? 'border border-[#D4E0B8]/40 bg-gradient-to-b from-primary-start to-primary-end text-white shadow-sm'
                : 'text-white/85 hover:bg-white/10'
            }`}
          >
            <Utensils className="h-4 w-4" strokeWidth={1.75} />
            <span>Order</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectNav('my-order')}
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors sm:text-sm ${
              activeNav === 'my-order'
                ? 'border border-[#D4E0B8]/40 bg-white/15 text-white'
                : 'text-white/85 hover:bg-white/10'
            }`}
          >
            <Receipt className="h-4 w-4" strokeWidth={1.75} />
            <span>My Order</span>
            {activeOrdersCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-accent px-1.5 text-[11px] font-bold text-white">
                {activeOrdersCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onCallWaiter}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-white/85 hover:bg-white/10 sm:text-sm"
          >
            <Bell className="h-4 w-4" strokeWidth={1.75} />
            <span className="hidden sm:inline">Call Waiter</span>
          </button>

          <button
            type="button"
            onClick={onOpenHelp}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-white/85 hover:bg-white/10 sm:text-sm"
          >
            <HelpCircle className="h-4 w-4" strokeWidth={1.75} />
            <span className="hidden sm:inline">Help</span>
          </button>
        </nav>
      </div>

      {/* Hero greeting + glass pills */}
      <div className="relative mx-auto max-w-7xl px-4 pt-6 pb-14 sm:px-6 sm:pt-8 sm:pb-16 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:pr-[400px]">
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={onOpenNicknameSheet}
              className="group inline-flex items-center gap-2 text-left"
              title="Click to edit your nickname"
            >
              <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Hi, {session.nickname}! <span aria-hidden="true">👋</span>
              </h1>
              <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-[#D4E0B8] opacity-90 group-hover:bg-white/20">
                Edit
              </span>
            </button>
            <p className="text-sm text-white/80 sm:text-base">
              Let&apos;s brew something amazing today.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenNicknameSheet}
              className="inline-flex min-h-11 items-center gap-3 rounded-full border border-[#D4E0B8]/35 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/15 sm:text-sm"
            >
              <span>{locationLabel}</span>
              <span className="h-4 w-px bg-white/25" aria-hidden="true" />
              <span className="inline-flex items-center gap-1.5 text-[#EBF0E1]">
                <Users className="h-4 w-4" strokeWidth={1.75} />
                {session.orderType === 'dine_in' ? session.guestCountLabel : 'Counter Pickup'}
              </span>
            </button>

            <button
              type="button"
              onClick={onCallWaiter}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#D4E0B8]/40 bg-gradient-to-b from-primary-start/90 to-primary-end/95 px-4 py-2 text-xs font-semibold text-white shadow-sm backdrop-blur-md transition-colors hover:from-primary hover:to-primary-hover sm:text-sm"
            >
              <Bell className="h-4 w-4" strokeWidth={1.75} />
              <span>Call Waiter</span>
            </button>
          </div>
        </div>
      </div>

      {/* Organic curved wave transitioning into #F7F3EA canvas */}
      <div className="pointer-events-none relative -mt-8 w-full overflow-hidden leading-none">
        <svg
          viewBox="0 0 1440 72"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-10 w-full sm:h-14"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 36C240 76 480 0 720 34C960 68 1200 10 1440 42V72H0V36Z"
            fill="#F7F3EA"
          />
        </svg>
      </div>
    </header>
  );
}
