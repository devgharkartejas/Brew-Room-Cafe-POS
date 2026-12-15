import {
  Coffee,
  Cookie,
  CupSoda,
  IceCreamBowl,
  Leaf,
  Nut,
  Pizza,
  Sandwich,
  Search,
  Sparkles,
  Sprout,
  Utensils,
} from 'lucide-react';
import type { DietTag, MenuCategory } from '@/shared/types/pos';

interface CategoryFilterStripProps {
  categories: MenuCategory[];
  selectedCategoryId: string;
  selectedDiet: DietTag | 'all';
  searchQuery: string;
  onSelectCategory: (categoryId: string) => void;
  onSelectDiet: (diet: DietTag | 'all') => void;
  onSearchChange: (query: string) => void;
}

const CATEGORY_ICON_MAP: Record<string, typeof Coffee> = {
  'cat-coffee': Coffee,
  'cat-matcha': Leaf,
  'cat-cold-brews': CupSoda,
  'cat-burgers': Sandwich,
  'cat-pizzas': Pizza,
  'cat-snacks': Cookie,
  'cat-desserts': IceCreamBowl,
};

const DIET_FILTERS: Array<{
  id: DietTag | 'all';
  label: string;
  icon: typeof Leaf | null;
}> = [
  { id: 'all', label: 'All Dietary', icon: null },
  { id: 'veg', label: 'Veg', icon: Leaf },
  { id: 'vegan', label: 'Vegan', icon: Sprout },
  { id: 'contains_nuts', label: 'Contains Nuts', icon: Nut },
];

export function CategoryFilterStrip({
  categories,
  selectedCategoryId,
  selectedDiet,
  searchQuery,
  onSelectCategory,
  onSelectDiet,
  onSearchChange,
}: CategoryFilterStripProps) {
  return (
    <div className="space-y-3">
      {/* Horizontal icon category pill strip */}
      <div
        className="flex gap-2.5 overflow-x-auto pb-1"
        role="tablist"
        aria-label="Menu categories"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategoryId === 'all'}
          onClick={() => onSelectCategory('all')}
          className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors ${
            selectedCategoryId === 'all'
              ? 'border-primary bg-primary text-white shadow-sm'
              : 'border-border-subtle bg-surface text-ink-primary hover:bg-surface-subtle'
          }`}
        >
          <Sparkles className="h-4 w-4" strokeWidth={1.75} />
          <span>All</span>
        </button>

        {categories.map((category) => {
          const isSelected = selectedCategoryId === category.id;
          const Icon = CATEGORY_ICON_MAP[category.id] ?? Utensils;
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectCategory(category.id)}
              className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors ${
                isSelected
                  ? 'border-primary bg-primary text-white shadow-sm'
                  : 'border-border-subtle bg-surface text-ink-primary hover:bg-surface-subtle'
              }`}
            >
              <Icon
                className={`h-4 w-4 ${isSelected ? 'text-white' : 'text-matcha'}`}
                strokeWidth={1.75}
              />
              <span>{category.name}</span>
            </button>
          );
        })}
      </div>

      {/* Compact search + dietary filter chips */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
            strokeWidth={1.75}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search coffee, matcha, burgers..."
            aria-label="Search menu items"
            className="min-h-10 w-full rounded-full border border-border-default bg-surface pr-4 pl-10 text-sm text-ink-primary placeholder:text-ink-muted"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Dietary filter">
          {DIET_FILTERS.map((diet) => {
            const Icon = diet.icon;
            const isActive = selectedDiet === diet.id;
            return (
              <button
                key={diet.id}
                type="button"
                onClick={() => onSelectDiet(diet.id)}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'border-primary-border bg-primary-soft text-primary'
                    : 'border-border-subtle bg-surface text-ink-secondary hover:bg-surface-subtle'
                }`}
              >
                {Icon && <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />}
                <span>{diet.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
