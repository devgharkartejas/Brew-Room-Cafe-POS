import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Coffee,
  Menu,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { MOCK_CAFE_CONFIG } from '@/features/customer-menu/data/mockMenu';

export type NavSectionId =
  | 'discover'
  | 'menu'
  | 'experiences'
  | 'book'
  | 'rewards';

interface HeaderProps {
  activeSection: NavSectionId;
  cartCount: number;
  customerNickname: string;
  onNavigate: (section: NavSectionId) => void;
  onToggleCart: () => void;
  onOrderNow: () => void;
}

const NAV_LINKS: Array<{ id: NavSectionId; label: string; hasCaret?: boolean }> = [
  { id: 'discover', label: 'Discover' },
  { id: 'menu', label: 'Explore Menu', hasCaret: true },
  { id: 'experiences', label: 'Experiences' },
  { id: 'book', label: 'Book a Table' },
  { id: 'rewards', label: 'Rewards' },
];

export function Header({
  activeSection,
  cartCount,
  customerNickname,
  onNavigate,
  onToggleCart,
  onOrderNow,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (section: NavSectionId) => {
    onNavigate(section);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 h-[72px] border-b border-border-subtle bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1920px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand mark */}
        <a
          href="#discover"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('discover');
          }}
          className="flex items-center gap-2.5 text-espresso"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-matcha-soft text-matcha-hover">
            <Coffee className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg font-bold tracking-tight text-espresso sm:text-xl">
              {MOCK_CAFE_CONFIG.name}
            </span>
            <span className="mt-0.5 text-[10px] font-semibold tracking-[0.2em] text-ink-muted">
              {MOCK_CAFE_CONFIG.tagline}
            </span>
          </span>
        </a>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => handleNavClick(link.id)}
                className={`relative inline-flex min-h-11 items-center gap-1 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'text-primary'
                    : 'text-ink-primary hover:text-primary'
                }`}
              >
                <span>{link.label}</span>
                {link.hasCaret && (
                  <ChevronDown className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-2 h-0.5 rounded-full bg-primary"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onToggleCart}
            aria-label={`Open order bag, ${cartCount} items`}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-control border border-border-subtle bg-surface text-espresso transition-colors hover:bg-surface-subtle"
          >
            <ShoppingBag className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            {cartCount > 0 && (
              <span className="price absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleCart}
            title={`Ordering as ${customerNickname || 'Guest'}`}
            className="hidden h-11 items-center gap-1.5 rounded-control border border-border-subtle bg-surface px-3 text-sm font-medium text-ink-primary transition-colors hover:bg-surface-subtle sm:inline-flex"
          >
            <User className="h-4 w-4 text-ink-secondary" strokeWidth={1.75} aria-hidden="true" />
            <span className="max-w-[96px] truncate">
              {customerNickname.trim() || 'Guest'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOrderNow}
            className="cafe-primary hidden rounded-full text-sm sm:inline-flex"
          >
            <span>Order Now</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-border-subtle bg-surface text-espresso lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-b border-border-subtle bg-surface px-4 py-3 shadow-card lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNavClick(link.id)}
                  className={`flex min-h-11 items-center justify-between rounded-control px-3 text-left text-sm font-semibold ${
                    isActive
                      ? 'bg-primary-soft text-primary'
                      : 'text-ink-primary hover:bg-surface-subtle'
                  }`}
                >
                  <span>{link.label}</span>
                  {isActive && <span className="text-xs">Active</span>}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
