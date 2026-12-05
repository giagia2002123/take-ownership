# Submission

## What is built

Take Ownership web shop — store, cart, checkout, admin products, admin orders.

## Extras implemented

- Sort products by price or battery.
- Cart survives a browser refresh (localStorage).
- Checkout validates phone (10 digits starting with 0) and email format.
- Delete a product in admin with confirmation.
- Change an order's status in admin; cancelling restores stock.

## Stack

- Backend: Python 3.12, FastAPI, SQLAlchemy Core, SQLite (`data.db`).
- Frontend: Node 22, TypeScript, React 18, Vite, React Router 6, Axios.
- Tests: pytest (backend rules + stock), Vitest (frontend money + shipping), Playwright E2E.

## Commands

```
npm install      # installs everything; postinstall runs uv sync
npm run dev      # starts backend :8000 and frontend :5173 together
npm run seed     # resets data.db to seed data
npm test         # Vitest + pytest + Playwright E2E
```
