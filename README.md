# FlowPay

A mobile-first digital dollar banking prototype. **Every balance, person, card and payment is fictional.** There is no backend, no banking integration and no real money.

## Run it

```bash
npm install
npm run dev      # http://localhost:3100
```

Demo PIN: `1234`

| Command | What it does |
| --- | --- |
| `npm run build` then `npm start` | Production build on port 3100 |
| `npm run typecheck` / `npm run lint` | Static checks |
| `npm run icons` | Rebuilds the PWA icons after a brand change |

## Rebrand

Edit `src/config/brand.ts` (name, colours, logo, demo label, PIN), then run `npm run icons`.

## Where things are

- `src/store/bank.ts`: account state and every money rule, saved to local storage
- `src/lib/money.ts`: integer-cent maths and keypad input rules
- `src/lib/seed.ts`: fictional people, history, shops and offers
- `src/components/flow/`: payment screen and the send/request journey
- `src/components/{money,card,discover,activity,profile}/`: the other screens

Built with Next.js, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion and Zustand.
