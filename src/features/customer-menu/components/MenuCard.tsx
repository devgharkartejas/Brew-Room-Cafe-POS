import { useState } from 'react';
import { Coffee, Heart, Leaf, Nut, Plus, SlidersHorizontal, Sprout, Star } from 'lucide-react';
import type { StorefrontMenuItem } from '@/features/customer-menu/data/mockCafeData';
import type { DietTag } from '@/shared/types/pos';
import { formatINR } from '@/shared/utils/currency';

interface MenuCardProps {
  item: StorefrontMenuItem;
  isFavorite: boolean;
  onToggleFavorite: (itemId: string) => void;
  onQuickAdd: (item: StorefrontMenuItem) => void;
  onCustomize: (item: StorefrontMenuItem) => void;
}

const DIET_BADGE: Record<DietTag, { label: string; className: string; icon: typeof Leaf }> = {
  veg: {
    label: 'Veg',
    className: 'bg-success-soft text-success',
    icon: Leaf,
  },
  vegan: {
    label: 'Vegan',
    className: 'bg-primary-soft text-primary',
    icon: Sprout,
  },
  non_veg: {
    label: 'Non-Veg',
    className: 'bg-danger-soft text-danger',
    icon: Leaf,
  },
  contains_nuts: {
    label: 'Nuts',
    className: 'bg-warning-soft text-warning',
    icon: Nut,
  },
};

export function MenuCard({
  item,
  isFavorite,
  onToggleFavorite,
  onQuickAdd,
  onCustomize,
}: MenuCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const badge = DIET_BADGE[item.dietTag];
  const BadgeIcon = badge.icon;
  const hasModifiers = item.modifiers.length > 0;

  return (
    <article
      className={`cafe-card flex flex-col overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 ${
        item.isAvailable ? '' : 'opacity-75'
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-subtle">
        {item.imageUrl && !imgFailed ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-surface-subtle to-primary-soft/60 text-espresso">
            <Coffee className="h-7 w-7 text-matcha" strokeWidth={1.75} />
            <span className="text-[11px] font-medium text-ink-muted">Freshly Crafted</span>
          </div>
        )}

        {/* Top-left Bestseller & Dietary badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1.5">
          {item.isBestseller && (
            <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2.5 py-0.5 text-[11px] font-bold text-warning shadow-xs">
              <Star className="h-3 w-3 fill-amber-accent text-amber-accent" strokeWidth={1.75} />
              Bestseller
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold shadow-xs ${badge.className}`}
          >
            <BadgeIcon className="h-3 w-3" strokeWidth={1.75} />
            {badge.label}
          </span>
        </div>

        {/* Top-right favorite heart */}
        <button
          type="button"
          onClick={() => onToggleFavorite(item.id)}
          aria-label={isFavorite ? `Remove ${item.name} from favorites` : `Save ${item.name} to favorites`}
          className="absolute top-2.5 right-2.5 inline-flex h-9 w-9 items-center justify-center rounded-full bg-header-dark/55 text-white backdrop-blur-xs transition-colors hover:bg-header-dark/80"
        >
          <Heart
            className={`h-4 w-4 ${isFavorite ? 'fill-amber-accent text-amber-accent' : 'text-white'}`}
            strokeWidth={1.75}
          />
        </button>

        {!item.isAvailable && (
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-danger-soft px-2.5 py-0.5 text-xs font-semibold text-danger">
            Unavailable
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="space-y-1">
          <h3 className="font-display text-base font-bold leading-snug text-espresso">
            {item.name}
          </h3>
          <p className="line-clamp-2 text-xs leading-relaxed text-ink-secondary">
            {item.description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex flex-col">
            <span className="price text-lg text-espresso">{formatINR(item.pricePaise)}</span>
            {hasModifiers && item.isAvailable && (
              <button
                type="button"
                onClick={() => onCustomize(item)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-matcha hover:underline"
              >
                <SlidersHorizontal className="h-3 w-3" strokeWidth={1.75} />
                Customize
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={!item.isAvailable}
            onClick={() => (hasModifiers ? onCustomize(item) : onQuickAdd(item))}
            className="cafe-primary min-h-10 px-4 text-xs"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            <span>{item.isAvailable ? 'Add' : 'Out'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
