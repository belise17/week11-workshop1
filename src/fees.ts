import type { TransactionType } from "./types.js";

type Band = { max: number; fee: number };

const BANDS: readonly Band[] = [
  { max: 1_000, fee: 20 },
  { max: 10_000, fee: 100 },
  { max: 150_000, fee: 250 },
  { max: Infinity, fee: 1_500 }
];

export function calculateFee(
  amount: number,
  type: TransactionType
): number {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new RangeError("Amount must be a positive number");
  }

  if (type === "receive") {
    return 0;
  }

  const band = BANDS.find((item) => amount <= item.max);
  return band?.fee ?? 0;
}
