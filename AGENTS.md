# Dualcom360_Front_Client — Engineering Rules

Scope: public client frontend repository for DUALCOM 360 (Astro 5 + Tailwind CSS v4 + TypeScript strict).

## Architecture & Scope

1. Keep static site generation (`output: 'static'`) with minimal client-side JavaScript (only for accessible interactions such as the mobile menu).
2. Use TypeScript in strict mode (`astro/tsconfigs/strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`).
3. Use English identifiers in code and Spanish for business UI copy.
4. Keep this repository strictly limited to the public client frontend. Do not add backend services, Angular admin code, confidential business documents, prototypes, or client data.
5. Do not simulate unimplemented backend features (no fake quote persistence, no certificate validation before real backend integration).

## Styling & Visual Identity

1. Use local Tailwind CSS v4 via `@tailwindcss/vite` mapped through `@theme inline` in `src/styles/global.css`. Never use Tailwind CDN or `@astrojs/tailwind`.
2. Treat `src/styles/tokens/design-tokens.css` as a read-only synchronized copy of the corporate visual baseline. Never edit it locally without formal approval and manifest update (`src/styles/tokens/tokens-manifest.json`).
3. Use semantic corporate Tailwind classes (`bg-ui-*`, `text-ui-*`, `border-ui-*`, `bg-brand-*`) and static complete class names (avoid dynamic class concatenation).
4. Preserve the official independent DUALCOM logo without redrawing, recoloring, stretching, or extracting it from flyers or letterheads. Use local authorized assets only; never hotlink external unverified images or fonts.

## Accessibility, SEO & Security

1. Target WCAG 2.2 AA: keyboard navigation, double-ring `:focus-visible`, accessible color contrast (≥ 4.5:1 normal text, ≥ 3:1 UI/large text), non-color status cues, and minimum `44px` (`min-h-control`) height for interactive controls.
2. Validate both automated accessibility (`@axe-core/playwright`) and manual keyboard/focus/responsive reflow checks (`320px`, `390px`, `768px`, `1024px`, `1440px`).
3. Keep indexing disabled by default (`PUBLIC_ALLOW_INDEXING=false`). Exclude demo/test views, empty editorial pages, and unapproved legal documents from production builds, sitemap, and indexing.
4. Serialize JSON-LD safely (`serializeJsonLd`) and keep all external links protected with `rel="noopener noreferrer"`.
5. Never commit `.env`, secrets, credentials, personal data, or local absolute filesystem paths.

## Dependencies & Quality Workflow

1. Use `npm` and maintain a reproducible `package-lock.json`. Avoid unnecessary dependencies and never run `npm audit fix --force`.
2. Before proposing changes or commits, run and report honest results for:
   - `npm run check`
   - `npm run lint`
   - `npm run format:check`
   - `npm run test:unit` (including `tokens-integrity.test.ts`)
   - `npm run build`
   - `npm run test:e2e` (use `PLAYWRIGHT_CHANNEL=msedge` on Windows when local Edge is available)
3. Follow branch discipline (`main`, `develop`, `feature/*`, `fix/*`). Ask for explicit approval before destructive commands, installing new dependencies, committing, pushing, or deploying.
