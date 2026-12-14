# CafeOS Build Progress Log

## Step 1 — Foundation & Theme Tokens (2026-12-14)
- **Files touched:**
  - Removed previous prototype files under `src/features/customer-menu/`.
  - Updated `package.json` (`name: "cafeos"`) and `index.html` (`CafeOS — Cafe Storefront & POS`, `Fraunces` + `Inter` fonts).
  - Configured exact Tailwind CSS v4 `@theme` tokens, base styles, `.cafe-card`, `.cafe-primary`, `.price`, and `prefers-reduced-motion` rules in `src/index.css` (without any external screenshot layout classes).
  - Set up vertical-slice folders (`src/app/`, `src/features/customer-menu/`, `src/features/ordering/`, `src/features/staff-pos/`, `src/features/admin/`, `src/shared/types/pos.ts`, `src/shared/utils/currency.ts`).
  - Added placeholder routes in `src/app/routes.tsx` (`/`, `/kitchen`, `/manager`, `/admin`, `/platform`) and wired `src/app/App.tsx`.
- **What works:**
  - `npm run typecheck` (`tsc --noEmit`) passes with 0 errors.
  - `npm run build` (`tsc -b && vite build`) passes cleanly (`dist/index.html`, `dist/assets/*.css`, `dist/assets/*.js`).
- **Next step:**
  - Step 2: Build the original Custom Cafe Storefront & QR Cart Shell (mocked) using the CafeOS design tokens.

## Step 2 — Custom Cafe Storefront & QR Cart Shell (2026-12-14)
- **Files touched:**
  - `src/features/customer-menu/data/mockCafeData.ts`: Added mocked cafe, tables, categories, and 8 menu items (integer paise, dietary tags, modifiers, and out-of-stock state).
  - `src/features/ordering/utils/splitBill.ts`: Added integer-paise `splitEqually`, `splitByItems`, and `validateCustomSplit` with deterministic 1-paise remainder allocation.
  - `src/features/ordering/hooks/useGuestOrderState.ts`: Added nickname-only guest session, bounded cart state, order placement (`placed` for first order, `accepted` for subsequent orders on the same bill), pre-`preparing` cancellation, and mock status progression.
  - `src/features/ordering/components/{NicknameSheet,OrderPanel,SplitBillModal}.tsx` & `src/features/ordering/index.ts`: Built guest onboarding, desktop/mobile order & bill tracker panel, and interactive Equal / By-Item / Custom split-bill modal.
  - `src/features/customer-menu/components/{StorefrontHeader,CafeIntroBanner,MenuFilters,MenuCard,ModifierModal}.tsx`, `CustomerMenuPage.tsx`, & `src/features/customer-menu/index.ts`: Built original responsive storefront layout using `Design.md` tokens, sticky desktop cart rail, and mobile bottom cart bar + drawer.
  - `src/app/routes.tsx`: Wired `/` to `CustomerMenuPage`.
- **What works:**
  - `npm run typecheck` (`tsc --noEmit`) passes with 0 errors.
  - `npm run build` (`tsc -b && vite build`) passes cleanly (`dist/index.html`, `dist/assets/*.css`, `dist/assets/*.js`).
- **Next step:**
  - Step 3: Multi-Tenant Supabase Schema, RLS & Two-Cafe Isolation Test.
