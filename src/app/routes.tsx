import { Coffee, ShieldCheck, UtensilsCrossed } from 'lucide-react';
import { createBrowserRouter, Link } from 'react-router-dom';
import { CustomerMenuPage } from '@/features/customer-menu';
import { formatINR } from '@/shared/utils/currency';

interface SlicePlaceholderProps {
  title: string;
  subtitle: string;
  stepLabel: string;
}

function SlicePlaceholder({ title, subtitle, stepLabel }: SlicePlaceholderProps) {
  return (
    <main className="min-h-screen px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="cafe-card flex flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-control bg-primary-soft text-primary">
              <Coffee className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <p className="font-display text-lg font-bold text-espresso">CafeOS</p>
              <p className="text-xs text-ink-muted">Foundation &amp; Theme Tokens</p>
            </div>
          </div>

          <nav aria-label="Workspace slices" className="flex flex-wrap items-center gap-2 text-sm">
            <Link
              to="/"
              className="rounded-control border border-border-default px-3 py-1.5 font-medium text-ink-primary hover:bg-surface-subtle"
            >
              Storefront
            </Link>
            <Link
              to="/kitchen"
              className="rounded-control border border-border-default px-3 py-1.5 font-medium text-ink-primary hover:bg-surface-subtle"
            >
              Kitchen
            </Link>
            <Link
              to="/manager"
              className="rounded-control border border-border-default px-3 py-1.5 font-medium text-ink-primary hover:bg-surface-subtle"
            >
              Manager
            </Link>
            <Link
              to="/admin"
              className="rounded-control border border-border-default px-3 py-1.5 font-medium text-ink-primary hover:bg-surface-subtle"
            >
              Admin
            </Link>
          </nav>
        </header>

        <section className="cafe-card space-y-5 p-6 sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary-border bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
            <UtensilsCrossed className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{stepLabel}</span>
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
            <p className="text-base text-ink-secondary">{subtitle}</p>
          </div>

          <div className="grid gap-4 rounded-card border border-border-subtle bg-surface-subtle p-4 sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-ink-muted">Sample Item</p>
              <p className="mt-1 font-semibold text-espresso">Iced Matcha Latte</p>
            </div>
            <div>
              <p className="text-xs font-medium text-ink-muted">Tabulated INR</p>
              <p className="price mt-1 text-lg text-espresso">{formatINR(24000)}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-ink-muted">Status Pill</p>
              <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-preparing-soft px-2.5 py-0.5 text-xs font-semibold text-preparing">
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                Tokens Active
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button type="button" className="cafe-primary">
              Ready for Step 2
            </button>
            <span className="text-xs text-ink-muted">
              Warm ivory canvas, espresso ink, cherry primary &amp; matcha accents.
            </span>
          </div>
        </section>
      </div>
    </main>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <CustomerMenuPage />,
  },
  {
    path: '/kitchen',
    element: (
      <SlicePlaceholder
        stepLabel="Step 6 · Upcoming Slice"
        title="Barista & Kitchen Queue"
        subtitle="Live order alerts and preparing/ready status transitions will be implemented in Step 6."
      />
    ),
  },
  {
    path: '/manager',
    element: (
      <SlicePlaceholder
        stepLabel="Steps 6–7 · Upcoming Slice"
        title="Manager POS & Billing"
        subtitle="Order acceptance, counter entry, split/merge bills, and cash/UPI settlement will be implemented in Steps 6–7."
      />
    ),
  },
  {
    path: '/admin',
    element: (
      <SlicePlaceholder
        stepLabel="Steps 4 & 8 · Upcoming Slice"
        title="Cafe Admin & Analytics"
        subtitle="Menu & modifier CRUD, day-close reconciliation, and exports will be implemented in Steps 4 and 8."
      />
    ),
  },
  {
    path: '/platform',
    element: (
      <SlicePlaceholder
        stepLabel="Step 8 · Upcoming Slice"
        title="Platform Owner Console"
        subtitle="Multi-tenant cafe onboarding, plan tiers, and subscription pause controls will be implemented in Step 8."
      />
    ),
  },
]);
