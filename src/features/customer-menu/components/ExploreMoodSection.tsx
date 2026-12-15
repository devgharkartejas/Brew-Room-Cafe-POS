import { useState } from 'react';
import { ArrowRight, BookOpen, Heart, IceCreamBowl, Leaf, Sparkles, Users } from 'lucide-react';
import { MOCK_MOOD_CARDS, type MoodTag } from '@/features/customer-menu/data/mockCafeData';

interface ExploreMoodSectionProps {
  selectedMood: MoodTag | null;
  onSelectMood: (mood: MoodTag | null) => void;
}

const MOOD_ICON_MAP: Record<MoodTag, typeof Heart> = {
  date_specials: Heart,
  group_combos: Users,
  matcha_picks: Leaf,
  desserts: IceCreamBowl,
  solo_study: BookOpen,
  under_299: Sparkles,
};

export function ExploreMoodSection({ selectedMood, onSelectMood }: ExploreMoodSectionProps) {
  const [failedIds, setFailedIds] = useState<string[]>([]);

  const handleToggleMood = (moodId: MoodTag) => {
    onSelectMood(selectedMood === moodId ? null : moodId);
  };

  return (
    <section aria-labelledby="explore-mood-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="explore-mood-heading" className="font-display text-2xl font-bold text-espresso">
          Explore by Mood
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'solo_study', label: 'Solo & Study' },
              { id: 'under_299', label: 'Under ₹299' },
            ] as const
          ).map((chip) => {
            const active = selectedMood === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => handleToggleMood(chip.id)}
                className={`min-h-9 rounded-full border px-3 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-primary bg-primary text-white'
                    : 'border-border-default bg-surface text-ink-secondary hover:bg-surface-subtle'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {MOCK_MOOD_CARDS.map((card) => {
          const Icon = MOOD_ICON_MAP[card.id];
          const isSelected = selectedMood === card.id;
          const imgFailed = failedIds.includes(card.id);

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleToggleMood(card.id)}
              className={`group relative flex h-28 items-end overflow-hidden rounded-card border text-left transition-all ${
                isSelected
                  ? 'border-primary ring-2 ring-primary/40'
                  : 'border-border-subtle hover:-translate-y-0.5'
              }`}
            >
              {!imgFailed ? (
                <img
                  src={card.imageUrl}
                  alt={card.label}
                  loading="lazy"
                  onError={() => setFailedIds((prev) => [...prev, card.id])}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 bg-header-dark" />
              )}

              <div
                aria-hidden="true"
                className={`absolute inset-0 bg-gradient-to-t ${card.accentBg}`}
              />

              <div className="relative flex w-full items-center justify-between gap-2 px-3.5 py-3 text-white">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0 text-[#EBF0E1]" strokeWidth={1.75} />
                  <div>
                    <p className="text-sm font-bold leading-tight">{card.label}</p>
                    <p className="text-[11px] text-white/80">{card.subtitle}</p>
                  </div>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-white/90 transition-transform group-hover:translate-x-0.5"
                  strokeWidth={1.75}
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
