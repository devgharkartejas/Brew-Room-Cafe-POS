import { ArrowRight, MapPin } from 'lucide-react';
import { MOCK_HERO_FEATURED } from '@/features/customer-menu/data/mockMenu';
import type { HeroFeaturedItem } from '@/shared/types/pos';
import { formatINR } from '@/shared/utils/currency';

interface HeroSectionProps {
  onExploreMenu: () => void;
  onFindSpot: () => void;
  onSelectFeatured: (menuItemId: string) => void;
}

const HERO_IMAGE_URL =
  'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1600&q=80';

export function HeroSection({
  onExploreMenu,
  onFindSpot,
  onSelectFeatured,
}: HeroSectionProps) {
  return (
    <section
      id="discover"
      aria-labelledby="hero-heading"
      className="relative overflow-hidden rounded-panel bg-surface-dark shadow-card"
    >
      {/* Background café photo */}
      <img
        src={HERO_IMAGE_URL}
        alt="Warm sunlit interior of The Brew Room café with guests enjoying coffee and food"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      {/* Left-to-right espresso scrim */}
      <div aria-hidden="true" className="hero-scrim absolute inset-0" />

      <div className="relative z-10 flex min-h-[360px] flex-col justify-between gap-6 p-6 sm:p-8 lg:min-h-[420px] lg:flex-row lg:items-center lg:p-10">
        {/* Left copy & CTAs */}
        <div className="max-w-xl">
          <h1
            id="hero-heading"
            className="display-hero font-display font-bold text-ink-inverse"
          >
            Good Coffee.
            <br />
            Better Company.
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-ink-inverse/90">
            For first dates, long conversations, solo escapes and everything in
            between.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onExploreMenu}
              className="cafe-primary rounded-full text-sm sm:text-base"
            >
              <span>Explore the Menu</span>
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onFindSpot}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ink-inverse/50 bg-surface-dark/45 px-5 text-sm font-semibold text-ink-inverse backdrop-blur-xs transition-colors hover:bg-surface-dark/70 sm:text-base"
            >
              <MapPin className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Find Your Spot</span>
            </button>
          </div>
        </div>

        {/* Right featured drink cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:w-[320px] lg:grid-cols-1">
          {MOCK_HERO_FEATURED.map((item: HeroFeaturedItem) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectFeatured(item.menuItemId)}
              className="group flex items-center justify-between gap-3 rounded-card border border-champagne/80 bg-surface/95 p-3 text-left shadow-card backdrop-blur-xs transition-transform duration-150 hover:-translate-y-0.5"
            >
              <div className="min-w-0 flex-1">
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    item.badge === 'Signature'
                      ? 'bg-primary text-white'
                      : 'bg-matcha-soft text-matcha-hover'
                  }`}
                >
                  {item.badge}
                </span>
                <p className="mt-1.5 font-display text-base font-bold leading-snug text-espresso group-hover:text-primary">
                  {item.name}
                </p>
                <p className="price mt-1 text-sm text-espresso">
                  {formatINR(item.pricePaise)}
                </p>
              </div>
              <img
                src={item.imageUrl}
                alt={item.name}
                className="h-20 w-20 shrink-0 rounded-control object-cover"
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
