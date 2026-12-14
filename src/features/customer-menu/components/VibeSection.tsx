import { ArrowRight } from 'lucide-react';
import { MOCK_VIBES } from '@/features/customer-menu/data/mockMenu';
import type { VibeId } from '@/shared/types/pos';

interface VibeSectionProps {
  activeVibe: VibeId | null;
  onSelectVibe: (vibeId: VibeId | null) => void;
}

export function VibeSection({ activeVibe, onSelectVibe }: VibeSectionProps) {
  return (
    <section
      id="experiences"
      aria-labelledby="vibe-heading"
      className="flex flex-col gap-5 xl:flex-row xl:items-stretch"
    >
      {/* Intro column */}
      <div className="flex shrink-0 flex-col justify-center xl:w-48">
        <h2
          id="vibe-heading"
          className="font-display text-3xl font-bold leading-tight text-espresso"
        >
          Choose
          <br />
          Your Vibe
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
          Different moods. Same home — The Brew Room.
        </p>
        {activeVibe && (
          <button
            type="button"
            onClick={() => onSelectVibe(null)}
            className="mt-3 self-start text-xs font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
          >
            Clear vibe filter
          </button>
        )}
      </div>

      {/* Six lifestyle cards */}
      <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {MOCK_VIBES.map((vibe) => {
          const isSelected = activeVibe === vibe.id;
          return (
            <button
              key={vibe.id}
              type="button"
              onClick={() => onSelectVibe(isSelected ? null : vibe.id)}
              aria-pressed={isSelected}
              className={`group relative aspect-[4/5] overflow-hidden rounded-card border text-left transition-transform duration-150 hover:-translate-y-0.5 ${
                isSelected
                  ? 'border-primary ring-2 ring-primary'
                  : 'border-border-subtle'
              }`}
            >
              <img
                src={vibe.imageUrl}
                alt={vibe.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
              />
              <div aria-hidden="true" className="photo-scrim absolute inset-0" />
              <div className="relative z-10 flex h-full flex-col justify-end p-3.5 text-ink-inverse">
                <h3 className="font-display text-base font-bold leading-tight">
                  {vibe.title}
                </h3>
                <div className="mt-1 flex items-end justify-between gap-2">
                  <p className="text-xs leading-snug text-ink-inverse/85">
                    {vibe.subtitle}
                  </p>
                  <span
                    aria-hidden="true"
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-ink-inverse/60 bg-surface-dark/40 transition-colors group-hover:bg-primary group-hover:border-primary"
                  >
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
