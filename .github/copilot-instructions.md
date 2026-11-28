# SIP THEORY — Engineering & Design Rules

- **Architecture:** Next.js App Router + TypeScript strict + Tailwind CSS + Framer Motion + Zustand (`useCommerceStore`).
- **Single Source of Truth:** Always import types from `@/types/ecommerce` and state actions from `@/store/useCommerceStore`. Never leave implicit `any` parameters.
- **Anti-Slop Editorial UI:**
  - Avoid generic bordered product cards or basic admin tables. Use asymmetric editorial layouts, hairline borders (`border-black/10`), generous whitespace, and Warm Alabaster (`#F6F5F1`) surfaces for Catalog, Checkout, Transactions, and Reports.
  - Use `liquid-glass` or `liquid-glass-dark` utility classes from `globals.css` for floating panels (Quick-Order Card, Cart Drawer).
  - Always apply `tabular-nums-mono` (`font-variant-numeric: tabular-nums`) to prices, stock counts, invoice numbers (`TRX-...`), and financial report columns.
- **Adaptive Contrast:** When `product.theme.isLightSurface` is `true` (e.g., Strawberry Crush, Tropical Escape), render dark text (`#141413`) or wrap controls in `liquid-glass-dark` so text remains readable.
- **WebGL Performance:** Load `HeroCanvas` via `next/dynamic` with `{ ssr: false }` and pause rendering (`active={false}`) via `IntersectionObserver` when scrolled out of view.
