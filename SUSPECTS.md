# SUSPECTS.md

Risks to investigate before and during the JavaScript-to-TypeScript migration.

| # | Suspected risk | Why it is risky | Planned check |
|---|---|---|---|
| 1 | CLI arguments are strings | An amount may be used as text instead of a number. | Parse and validate with `Number` and `Number.isInteger`. |
| 2 | Transaction types have different fields | A withdrawal should not require a contact; airtime should have a phone number. | Use a discriminated union. |
| 3 | `contact` may be missing | Withdrawals and airtime do not use a contact field. | Narrow by `transaction.type` before reading `contact`. |
| 4 | Dates may have inconsistent formats | Invalid or non-ISO dates can break sorting and month summaries. | Store ISO date strings and validate them when needed. |
| 5 | JSON files are untrusted input | `JSON.parse` does not guarantee the expected data structure. | Parse as `unknown` and use a type guard. |
| 6 | Amounts may be zero, negative, or non-finite | Invalid values can corrupt balances and fee calculations. | Validate at the CLI and fee-calculation boundaries. |
| 7 | Balance updates may apply fees incorrectly | Receive transactions should not reduce the balance by a fee in this exercise. | Test each transaction type and fee rule. |
| 8 | Object and array mutations can be hard to track | Updating the ledger in multiple places may cause inconsistent state. | Keep balance and transaction updates together in `addTransaction`. |
