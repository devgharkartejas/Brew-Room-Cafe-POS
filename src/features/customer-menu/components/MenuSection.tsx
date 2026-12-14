import {
  CakeSlice,
  Coffee,
  CupSoda,
  Flame,
  Leaf,
  Package,
  Pizza,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  Tag,
  UtensilsCrossed,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { MOCK_CATEGORIES } from '@/features/customer-menu/data/mockMenu';
import type {
  DietFilter,
  DietTag,
  DiscoveryFilter,
  MenuItem,
  VibeId,
} from '@/shared/types/pos';
import { formatINR } from '@/shared/utils/currency';

interface MenuSectionProps {
  items: MenuItem[];
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
  discoveryFilter: DiscoveryFilter;
  onSelectDiscovery: (filter: DiscoveryFilter) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  dietFilter: DietFilter;
  onDietFilterChange: (value: DietFilter) => void;
  activeVibe: VibeId | null;
  onResetFilters: () => void;
  onQuickAdd: (item: MenuItem) => void;
  onOpenCustomize: (item: MenuItem) => void;
}

const DISCOVERY_ITEMS: Array<{
  id: DiscoveryFilter;
  label: string;
  icon: ReactNode;
}> = [
  { id: 'recommended', label: 'Recommended for You', icon: <Sparkles className="h-4 w-4" strokeWidth={1.75} /> },
  { id: 'bestsellers', label: 'Bestsellers', icon: <Star className="h-4 w-4" strokeWidth={1.75} /> },
  { id: 'new_arrivals', label: 'New Arrivals', icon: <Flame className="h-4 w-4" strokeWidth={1.75} /> },
  { id: 'seasonal', label: 'Seasonal Specials', icon: <Leaf className="h-4 w-4" strokeWidth={1.75} /> },
  { id: 'under_299', label: 'Under ₹299', icon: <Tag className="h-4 w-4" strokeWidth={1.75} /> },
];

const CATEGORY_ICON_MAP: Record<string, ReactNode> = {
  coffee: <Coffee className="h-4 w-4" strokeWidth={1.75} />,
  matcha: <Leaf className="h-4 w-4" strokeWidth={1.75} />,
  refreshers: <CupSoda className="h-4 w-4" strokeWidth={1.75} />,
  burgers: <UtensilsCrossed className="h-4 w-4" strokeWidth={1.75} />,
  pizza: <Pizza className="h-4 w-4" strokeWidth={1.75} />,
  snacks: <Package className="h-4 w-4" strokeWidth={1.75} />,
  desserts: <CakeSlice className="h-4 w-4" strokeWidth={1.75} />,
  combos: <Sparkles className="h-4 w-4" strokeWidth={1.75} />,
};

const DIET_LABELS: Record<DietTag, { short: string; full: string }> = {
  veg: { short: 'Veg', full: 'Vegetarian' },
  vegan: { short: 'Vegan', full: 'Vegan' },
  contains_nuts: { short: 'Nuts', full: 'Contains Nuts' },
};

export function MenuSection({
  items,
  selectedCategory,
  onSelectCategory,
  discoveryFilter,
  onSelectDiscovery,
  searchQuery,
  onSearchChange,
  dietFilter,
  onDietFilterChange,
  activeVibe,
  onResetFilters,
  onQuickAdd,
  onOpenCustomize,
}: MenuSectionProps) {
  return (
    <section id="menu" aria-labelledby="menu-heading" className="space-y-5">
      {/* Top row: Section title + Category pills + Search + Dietary */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
        <div className="shrink-0 xl:w-48">
          <h2
            id="menu-heading"
            className="font-display text-3xl font-bold leading-tight text-espresso"
          >
            Explore
            <br />
            the Menu
          </h2>
        </div>

        <div className="flex flex-1 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            aria-pressed={selectedCategory === 'all'}
            className={`inline-flex min-h-10 items-center rounded-full border px-3.5 text-xs font-semibold transition-colors sm:text-sm ${
              selectedCategory === 'all'
                ? 'border-primary bg-primary text-white'
                : 'border-border-subtle bg-surface text-ink-primary hover:bg-surface-subtle'
            }`}
          >
            All
          </button>

          {MOCK_CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category.id)}
                aria-pressed={isSelected}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-semibold transition-colors sm:text-sm ${
                  isSelected
                    ? 'border-primary bg-primary text-white'
                    : 'border-border-subtle bg-surface text-ink-primary hover:bg-surface-subtle'
                }`}
              >
                <span aria-hidden="true">{CATEGORY_ICON_MAP[category.id]}</span>
                <span>{category.name}</span>
              </button>
            );
          })}

          {/* Search input */}
          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search for drinks, food..."
              aria-label="Search menu items"
              className="h-10 w-full rounded-full border border-control-border/60 bg-surface pr-3 pl-9 text-sm text-ink-primary placeholder:text-ink-muted"
            />
          </div>

          {/* Dietary filter */}
          <div className="relative">
            <label htmlFor="diet-filter" className="sr-only">
              Dietary preference
            </label>
            <select
              id="diet-filter"
              value={dietFilter}
              onChange={(e) => onDietFilterChange(e.target.value as DietFilter)}
              className="h-10 rounded-full border border-control-border/60 bg-surface px-3.5 text-sm font-medium text-ink-primary"
            >
              <option value="all">Dietary: All</option>
              <option value="veg">Veg</option>
              <option value="vegan">Vegan</option>
              <option value="contains_nuts">Contains Nuts</option>
            </select>
          </div>
        </div>
      </div>

      {/* Body: Discovery rail + Product grid */}
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        {/* Discovery rail */}
        <aside
          aria-label="Menu collections"
          className="flex shrink-0 gap-2 overflow-x-auto pb-1 xl:w-48 xl:flex-col xl:overflow-visible xl:pb-0"
        >
          {DISCOVERY_ITEMS.map((entry) => {
            const isSelected = discoveryFilter === entry.id;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => onSelectDiscovery(entry.id)}
                aria-pressed={isSelected}
                className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-control px-3 py-2 text-left text-xs font-semibold transition-colors sm:text-sm ${
                  isSelected
                    ? 'bg-primary-soft text-primary'
                    : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary'
                }`}
              >
                <span aria-hidden="true" className={isSelected ? 'text-primary' : 'text-ink-muted'}>
                  {entry.icon}
                </span>
                <span>{entry.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Product Grid */}
        <div className="min-w-0 flex-1">
          {items.length === 0 ? (
            <div className="cafe-card flex flex-col items-center justify-center p-10 text-center">
              <p className="font-display text-xl font-bold text-espresso">
                No matching items found
              </p>
              <p className="mt-1.5 max-w-md text-sm text-ink-secondary">
                {activeVibe
                  ? 'No menu items match the selected vibe and filters together.'
                  : 'Try clearing your search or switching dietary and category filters.'}
              </p>
              <button
                type="button"
                onClick={onResetFilters}
                className="cafe-primary mt-5 rounded-full text-sm"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
              {items.map((item) => {
                const diet = DIET_LABELS[item.dietTag];
                const hasModifiers = item.modifiers.length > 0;
                return (
                  <article
                    key={item.id}
                    className={`cafe-card flex flex-col overflow-hidden p-3 transition-shadow ${
                      !item.isAvailable ? 'opacity-75' : 'hover:shadow-md'
                    }`}
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rounded-control bg-surface-muted">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      {item.isBestseller && item.isAvailable && (
                        <span className="absolute top-2 left-2 rounded-full bg-surface-dark/85 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                          Bestseller
                        </span>
                      )}
                      {!item.isAvailable && (
                        <span className="absolute top-2 left-2 rounded-full bg-danger-soft px-2.5 py-0.5 text-[11px] font-semibold text-danger">
                          Sold Out
                        </span>
                      )}
                      {/* Non-color-only dietary indicator */}
                      <span
                        title={diet.full}
                        aria-label={diet.full}
                        className="absolute top-2 right-2 inline-flex items-center gap-1 rounded bg-surface/95 px-1.5 py-0.5 text-[10px] font-semibold text-espresso shadow-xs"
                      >
                        <span
                          aria-hidden="true"
                          className={`inline-block h-2 w-2 rounded-full ${
                            item.dietTag === 'contains_nuts'
                              ? 'bg-warning'
                              : 'bg-success'
                          }`}
                        />
                        <span>{diet.short}</span>
                      </span>
                    </div>

                    <div className="mt-3 flex flex-1 flex-col">
                      <h3 className="font-display text-base font-bold leading-snug text-espresso">
                        {item.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                        {item.description}
                      </p>

                      <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                        <span className="price text-base text-espresso">
                          {formatINR(item.pricePaise)}
                        </span>

                        <div className="flex items-center gap-1.5">
                          {hasModifiers && item.isAvailable && (
                            <button
                              type="button"
                              onClick={() => onOpenCustomize(item)}
                              aria-label={`Customize ${item.name}`}
                              className="inline-flex h-9 items-center gap-1 rounded-full border border-border-default bg-surface px-2.5 text-xs font-semibold text-espresso transition-colors hover:bg-surface-subtle"
                            >
                              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                              <span>Customize</span>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={!item.isAvailable}
                            onClick={() =>
                              hasModifiers ? onOpenCustomize(item) : onQuickAdd(item)
                            }
                            className="inline-flex h-9 items-center gap-1 rounded-full bg-primary px-3 text-xs font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-muted"
                          >
                            <Plus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                            <span>{item.isAvailable ? 'Add' : 'Unavailable'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
