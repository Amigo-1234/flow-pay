# Flowvest

A mobile-first dollar investment platform prototype. **Prices, funds, trades and returns are simulated.** There is no backend, no broker or bank integration and no real money.

## Run it

```bash
npm install
npm run dev      # http://localhost:3100
```

Practice PIN: `1234`

| Command | What it does |
| --- | --- |
| `npm run build` then `npm start` | Production build on port 3100 |
| `npm run typecheck` / `npm run lint` | Static checks |
| `npm run icons` | Rebuilds the PWA icons after a brand change |

## How it works

- **One ledger.** `src/store/account.ts` saves a list of transactions. Cash, holdings, average prices and every return are worked out from it in `src/lib/portfolio.ts`, so screens cannot disagree.
- **Simulated market.** `src/lib/market/engine.ts` gives each asset a repeatable price for any moment in time. Assets and their settings are in `src/lib/market/assets.ts`.
- **Integer cents.** `src/lib/money.ts` handles all money and unit maths.
- **Sample portfolio.** `src/lib/seed.ts` opens at $48,750.82.

## Rebrand

Edit `src/config/brand.ts` (name, colours, logo, practice label, PIN), then run `npm run icons`.

Built with Next.js, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion, d3-shape and Zustand.
