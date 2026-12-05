# Audit — Success Criteria

Date: 2026-12-05

| # | Criterion | Status | Notes |
|---|-----------|--------|-------|
| 1 | `npm install` + `npm run dev` → home shows 10 devices with photo, price, grade, battery | ✅ Pass | Auto-seeds on first run; all 10 seed products load via `/products` |
| 2 | Search by name (case-insensitive), filter by category, filter by grade, combinable | ✅ Pass | Backend `ilike` search + query params; frontend filters pass all three together |
| 3 | End-to-end buy: add to cart, change quantity, place order, see code, stock down, order in admin | ✅ Pass | Covered by Playwright E2E test (passes) |
| 4 | Shipping/total rules; sold-out and over-stock rejected | ✅ Pass | pytest covers 499 999, 500 000, 500 001 and stock edge cases; backend enforces in one transaction |
| 5 | Owner can add/edit products (grade, battery); store shows change at once | ✅ Pass | PUT writes all fields including null; no client-side cache; next page load is fresh |
| 6 | Changes survive restart; `npm run seed` resets to sample data | ✅ Pass | SQLite file persists; seed.py drops and recreates tables |
| 7 | `npm test` passes; tests for shipping and stock; no browser console errors | ✅ Pass | 37 tests pass (19 Vitest, 17 pytest, 1 Playwright); favicon served; React keys fixed |
| 8 | Interface follows brand (fonts, colors, panels, money format) | ✅ Pass | Instrument Sans/Serif/JetBrains Mono from Google Fonts; CSS tokens for all brand colors; darkened text on bright badges; `190.000 ₫` format; no one-edge borders or top-of-page lines |

All 8 criteria pass as of this run.
