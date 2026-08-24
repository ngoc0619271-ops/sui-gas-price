# Sui Gas Price

A small, read-only web app that shows the live Sui **testnet** reference gas price, current epoch, and a full system state summary. No wallet, no signing — just plain JSON-RPC over `fetch`.

## Framework

- **Next.js Pages Router** (`next@14.2.x`) with the `pages/` directory (App Router deliberately not used).
- **TypeScript** end-to-end.
- **Plain CSS** — no Tailwind, no UI lib. Dark theme, responsive grid, zero client wallet SDKs.
- Package manager: **pnpm**.

## Folder structure

```
sui-gas-price/
├── .npmrc                  # pnpm config (verify-deps-before-run=false)
├── next.config.mjs         # Next config
├── package.json
├── tsconfig.json
└── src/
    ├── lib/
    │   └── sui.ts          # JSON-RPC client + MIST/formatting helpers + types
    ├── pages/
    │   ├── _app.tsx        # App shell + global CSS
    │   └── index.tsx       # Home page: hero card, stats grid, system state table
    └── styles/
        └── globals.css     # Theme + layout
```

This is the idiomatic Next.js Pages Router layout: an `src/pages/` tree, with helpers extracted under `src/lib/`. Components are colocated with the page that uses them; nothing is over-engineered.

## Testnet endpoint

Reads live from the public Sui testnet fullnode:

```
https://fullnode.testnet.sui.io:443
```

Two RPC methods drive the page:

| Method | Purpose |
| --- | --- |
| `suix_getReferenceGasPrice` | The current reference gas price in MIST. |
| `suix_getLatestSuiSystemState` | Epoch number, epoch start time, duration, safe-mode flag, validator counts, total stake, supply, storage fund balances. |

The page derives an `epochInfo` view from the system state so consumers can navigate both surfaces from one place.

## Run

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

Build:

```bash
pnpm build
pnpm start        # serve the production build
```

## Implementation notes

- All formatting (`MIST → SUI`, duration, timestamps, large-number grouping) lives in `src/lib/sui.ts` so the page component stays presentation-only.
- `Reference Gas Price` is shown as MIST (the gas-unit denominator) with a SUI approximation underneath; the system state section also exposes both unit variants.
- Refresh button re-fetches immediately; a 1-second ticker updates the "refreshed Xs ago" label without re-hitting the network.
- Loading state uses a CSS shimmer; error state shows the raw RPC error message verbatim to aid debugging.