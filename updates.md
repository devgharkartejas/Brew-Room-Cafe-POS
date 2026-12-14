# The Brew Room Cafe POS — Progress Log (`updates.md`)

## Step 1 — Project Setup, Design Tokens & Vertical-Slice Structure
**Status:** Completed

### Files Touched
- `package.json`, `package-lock.json`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `vite.config.ts`, `index.html`, `.gitignore`
- `src/index.css` — Configured Tailwind CSS v4 `@theme` tokens (brand, neutral, semantic, radius, shadow), `:root` scrim, `@layer base` (radial champagne canvas, `Fraunces` headings, focus ring), `@layer components` (`.cafe-card`, `.cafe-primary`, `.hero-scrim`, `.photo-scrim`, `.price`, `.display-hero`), and `prefers-reduced-motion` support from `Reference/Design.md`.
- `src/app/App.tsx`, `src/app/routes.tsx`, `src/main.tsx`, `src/vite-env.d.ts` — Minimal React Router shell and Vite client types.
- `src/shared/types/pos.ts`, `src/shared/utils/currency.ts` — Core POS domain types (paise-based money, order/bill states) and `Intl.NumberFormat('en-IN')` INR formatter.
- `src/features/customer-menu/CustomerMenuPlaceholder.tsx`, `src/features/ordering/index.ts`, `src/features/staff-pos/index.ts`, `src/features/admin/index.ts` — Vertical-slice folder structure.

### What Works
- `npm run build` (`tsc -b && vite build`) compiles cleanly with zero TypeScript or Vite errors.
- Tailwind CSS v4 design tokens, `Fraunces` + `Inter` fonts, and INR `tabular-nums` currency formatting are wired and ready.
- Git repository initialized with `.gitignore` protecting `.env*`, key files, `node_modules`, and `dist`.

### What's Next
- **Step 2:** Customer-facing landing, vibe/menu/cart shell (mocked state first) matching `Reference/Design.md` and the **The Brew Room** reference image.

## Step 2 — Customer-Facing Landing, Vibe/Menu & Sticky Cart Shell (Mocked State)
**Status:** Completed

### Files Touched
- `src/shared/types/pos.ts` — Extended with vibe, discovery, dietary, split-bill, and mock receipt types.
- `src/features/customer-menu/data/mockMenu.ts` — Mocked 8 categories, 6 "Choose Your Vibe" cards, 2 hero featured drinks, 11 menu items (with integer-paise pricing and modifier groups), tables, and initial 3-item cart.
- `src/features/customer-menu/hooks/useCartState.ts` — Cart state hook (dine-in/takeaway, table selector, guest nickname only, group order toggle, bounded quantities, 5% illustrative tax in paise, mock `placed` order state).
- `src/features/customer-menu/components/Header.tsx`, `HeroSection.tsx`, `VibeSection.tsx`, `MenuSection.tsx` — Customer-facing landing, vibe cards, discovery rail, 8-category pills, search/dietary filters, and product grid.
- `src/features/customer-menu/components/CustomizationModal.tsx`, `SplitBillModal.tsx`, `CartRail.tsx` — Modifier modal (zero preselected paid extras), equal/by-item split-bill modal with deterministic paise rounding, and sticky cart rail / responsive drawer with UPI & Cash at café options.
- `src/features/customer-menu/CustomerMenuPage.tsx`, `src/app/routes.tsx` — Page composition and `/` route wiring.

### What Works
- `npm run build` (`tsc -b && vite build`) compiles cleanly with zero TypeScript or Vite errors.
- Full customer-facing discovery, vibe filtering, 8-category menu filtering, item customization, group order toggle, deterministic split-bill math, and cart checkout shell work with mocked state and `Reference/Design.md` tokens.

### What's Next
- **Step 3:** Supabase schema, migrations, RLS policies, and two-cafe isolation test.
