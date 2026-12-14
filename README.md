# MoMo Ledger — TypeScript

A small command-line mobile-money ledger for send, receive, withdraw, and airtime transactions.

## Requirements

- Node.js 22+
- npm

## Setup

```bash
npm install
```

## Type-check and build

```bash
npm run typecheck
npm run build
```

## Run the CLI

```bash
npm run dev -- list
npm run dev -- summary
```

Add a transaction:

```bash
npm run dev -- add send 5000 Alice "Lunch contribution"
npm run dev -- add receive 10000 Bob "Payment received"
npm run dev -- add withdraw 20000 AGENT-123 "Cash withdrawal"
npm run dev -- add airtime 1000 0788000000 "Airtime"
```

The ledger is stored in `data/transactions.json`. The sample file contains one example receive transaction. Back it up before experimenting if you want to preserve it.

## Production-style run

```bash
npm run build
node dist/cli.js list
node dist/cli.js summary
```

## Project structure

- `src/types.ts` — transaction and ledger models
- `src/fees.ts` — simplified example fee bands
- `src/format.ts` — money and date formatting
- `src/storage.ts` — JSON persistence and runtime validation
- `src/ledger.ts` — ledger operations
- `src/summary.ts` — totals and summaries
- `src/cli.ts` — command-line interface
- `SUSPECTS.md` — initial risks
- `FINDINGS.md` — compiler and validation findings

## Important

The fee bands are simplified workshop examples, not real mobile-money operator tariffs. This is a learning project, not a real financial service.
