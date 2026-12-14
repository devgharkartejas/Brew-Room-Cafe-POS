import { Coffee, Leaf, Nut, Plus, SlidersHorizontal, Sprout } from 'lucide-react';
import type { DietTag, MenuItem } from '@/shared/types/pos';
import { formatINR } from '@/shared/utils/currency';

interface MenuCardProps {
  item: MenuItem;
  onQuickAdd: (item: MenuItem) => void;
  onCustomize: (item: MenuItem) => void;
}

const DIET_BADGE: Record<DietTag, { label: string; className: string; icon: typeof Leaf }> = {
  veg: {
    label: 'Veg',
    className: 'bg-success-soft text-success',
    icon: Leaf,
  },
  vegan: {
    label: 'Vegan',
    className: 'bg-matcha-soft text-matcha-hover',
    icon: Sprout,
  },
  non_veg: {
    label: 'Non-Veg',
    className: 'bg-danger-soft text-danger',
    icon: Leaf,
  },
  contains_nuts: {
    label: 'Contains Nuts',
    className: 'bg-warning-soft text-warning',
    icon: Nut,
  },
};

export function MenuCard({ item, onQuickAdd, onCustomize }: MenuCardProps) {
  const badge = DIET_BADGE[item.dietTag];
  const BadgeIcon = badge.icon;
  const hasModifiers = item.modifiers.length > 0;

  return (
    <article
      className={`cafe-card flex flex-col overflow-hidden transition-opacity ${
        item.isAvailable ? '' : 'opacity-75'
      }`}
    >
      <div className="relative flex aspect-[4/3] items-center justify-center border-b border-border-subtle bg-surface-subtle px-4">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-espresso shadow-card">
            <Coffee className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <span className="text-[11px] font-medium tracking-wide text-ink-muted uppercase">
            Freshly Crafted
          </span>
        </div>

        <span
          className={`absolute top-3 left-3 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
        >
          <BadgeIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
          {badge.label}
        </span>

        {!item.isAvailable && (
          <span className="absolute top-3 right-3 rounded-full bg-danger-soft px-2.5 py-0.5 text-xs font-semibold text-danger">
            Unavailable
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 p-4">
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-lg font-bold leading-snug text-espresso">
              {item.name}
            </h3>
            <span className="price shrink-0 text-base text-espresso">
              {formatINR(item.pricePaise)}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-ink-secondary">{item.description}</p>
        </div>

        <div className="flex items-center gap-2 pt-1">
          {hasModifiers ? (
            <button
              type="button"
              disabled={!item.isAvailable}
              onClick={() => onCustomize(item)}
              className="cafe-primary w-full"
            >
              <SlidersHorizontal className="h-4 w-4" strokeWidth={1.75} />
              <span>{item.isAvailable ? 'Customize & Add' : 'Out of Stock'}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={!item.isAvailable}
              onClick={() => onQuickAdd(item)}
              className="cafe-primary w-full"
            >
              <Plus className="h-4 w-4" strokeWidth={1.75} />
              <span>{item.isAvailable ? 'Add to Order' : 'Out of Stock'}</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
