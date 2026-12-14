import { Coffee } from 'lucide-react';
import { formatINR } from '@/shared/utils/currency';

export function CustomerMenuPlaceholder() {
  return (
    <main className="min-h-screen px-6 py-12 md:px-10">
      <div className="mx-auto max-w-4xl">
        <div className="cafe-card p-8 md:p-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-matcha-soft px-3 py-1 text-xs font-semibold text-matcha-hover">
            <Coffee className="h-4 w-4" strokeWidth={1.75} />
            <span>Step 1 — Foundation Verified</span>
          </div>
          <h1 className="display-hero mb-4">The Brew Room</h1>
          <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">
            Vite, React, TypeScript, Tailwind CSS v4, and the{' '}
            <code className="rounded bg-surface-subtle px-1.5 py-0.5 text-sm text-espresso">
              design.md
            </code>{' '}
            token system are configured. Sample INR formatting:{' '}
            <span className="price text-espresso">{formatINR(29500)}</span> /{' '}
            <span className="price text-espresso">{formatINR(106995)}</span>.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="cafe-primary">
              Explore the Menu
            </button>
            <button
              type="button"
              className="inline-flex min-h-11 items-center justify-center rounded-control border border-border-default bg-surface px-5 text-sm font-semibold text-espresso transition-colors hover:bg-surface-subtle"
            >
              Find Your Spot
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
