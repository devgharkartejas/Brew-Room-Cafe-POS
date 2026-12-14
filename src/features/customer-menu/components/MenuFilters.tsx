import { Leaf, Nut, Search, Sprout } from 'lucide-react';
import type { DietTag, MenuCategory } from '@/shared/types/pos';

interface MenuFiltersProps {
  categories: MenuCategory[];
  selectedCategoryId: string;
  selectedDiet: DietTag | 'all';
  searchQuery: string;
  onSelectCategory: (categoryId: string) => void;
  onSelectDiet: (diet: DietTag | 'all') => void;
  onSearchChange: (query: string) => void;
}

const DIET_FILTERS: Array<{
  id: DietTag | 'all';
  label: string;
  icon: typeof Leaf | null;
}> = [
  { id: 'all', label: 'All Items', icon: null },
  { id: 'veg', label: 'Veg', icon: Leaf },
  { id: 'vegan', label: 'Vegan', icon: Sprout },
  { id: 'contains_nuts', label: 'Contains Nuts', icon: Nut },
];

export function MenuFilters({
  categories,
  selectedCategoryId,
  selectedDiet,
  searchQuery,
  onSelectCategory,
  onSelectDiet,
  onSearchChange,
}: MenuFiltersProps) {
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
            strokeWidth={1.75}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search espresso, matcha, tartine..."
            aria-label="Search menu items"
            className="min-h-11 w-full rounded-control border border-control-border bg-surface pr-3.5 pl-10 text-sm text-ink-primary placeholder:text-ink-muted"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Dietary filter">
          {DIET_FILTERS.map((diet) => {
            const Icon = diet.icon;
            const isActive = selectedDiet === diet.id;
            return (
              <button
                key={diet.id}
                type="button"
                onClick={() => onSelectDiet(diet.id)}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'border-matcha bg-matcha-soft text-matcha-hover'
                    : 'border-border-default bg-surface text-ink-secondary hover:bg-surface-subtle'
                }`}
              >
                {Icon && <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />}
                <span>{diet.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        className="flex gap-2 overflow-x-auto pb-1"
        role="tablist"
        aria-label="Menu categories"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategoryId === 'all'}
          onClick={() => onSelectCategory('all')}
          className={`min-h-11 shrink-0 rounded-control border px-4 text-sm font-semibold transition-colors ${
            selectedCategoryId === 'all'
              ? 'border-primary-border bg-primary text-white'
              : 'border-border-default bg-surface text-ink-primary hover:bg-surface-subtle'
          }`}
        >
          All Categories
        </button>

        {categories.map((category) => {
          const isSelected = selectedCategoryId === category.id;
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectCategory(category.id)}
              className={`min-h-11 shrink-0 rounded-control border px-4 text-sm font-semibold transition-colors ${
                isSelected
                  ? 'border-primary-border bg-primary text-white'
                  : 'border-border-default bg-surface text-ink-primary hover:bg-surface-subtle'
              }`}
            >
              {category.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
