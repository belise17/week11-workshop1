# FINDINGS.md

Compiler findings and fixes from the TypeScript migration.

| # | Bug / risk | File | How TypeScript or validation identifies it | Fix |
|---|---|---|---|---|
| 1 | CLI amount arrives as a string | `cli.ts` | CLI arguments are typed as strings or `undefined`, not numbers. | `parseAmount` converts and validates the input. |
| 2 | A contact is not present on every transaction | `ledger.ts`, `cli.ts` | Discriminated-union narrowing prevents reading `contact` on withdrawals and airtime. | Check `type` before accessing variant-specific fields. |
| 3 | JSON data may not match the Ledger shape | `storage.ts` | `JSON.parse` output is treated as `unknown` and must pass `isLedger`. | Validate top-level fields and every transaction. |
| 4 | A transaction may have an unsupported type | `storage.ts`, `cli.ts` | The type guard rejects unknown values; `assertNever` makes the CLI switch exhaustive. | Validate the union and handle each known variant. |
| 5 | Amounts may be zero, negative, or non-finite | `fees.ts`, `cli.ts` | Runtime validation rejects values outside the supported amount domain. | Require a positive whole-number amount. |
| 6 | Dates may be invalid strings | `format.ts` | `Date` parsing is checked with `Number.isNaN`. | Display `Invalid date` rather than formatting a bad value. |
| 7 | Missing storage file needs a deliberate default | `storage.ts` | The error is narrowed and only `ENOENT` triggers an empty ledger. | Return an empty ledger only when the file does not exist. |
| 8 | Receive transactions should not incur a fee | `fees.ts`, `ledger.ts` | The `TransactionType` argument makes the receive case explicit. | Return a zero fee for receive transactions. |

## Notes

These are the risks addressed in this TypeScript implementation. When migrating an instructor-provided JavaScript version, compare the compiler's actual diagnostics with this table and update it to record the exact findings from that starting code.
