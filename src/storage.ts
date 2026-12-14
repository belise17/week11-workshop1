import { readFile, writeFile } from "node:fs/promises";
import type { Ledger, Transaction } from "./types.js";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTransaction(value: unknown): value is Transaction {
  if (!isRecord(value)) return false;

  const commonFields =
    typeof value.id === "string" &&
    typeof value.amount === "number" &&
    Number.isFinite(value.amount) &&
    typeof value.fee === "number" &&
    Number.isFinite(value.fee) &&
    typeof value.date === "string" &&
    (value.note === undefined || typeof value.note === "string");

  if (!commonFields) return false;

  switch (value.type) {
    case "send":
    case "receive":
      return typeof value.contact === "string";
    case "withdraw":
      return typeof value.agentCode === "string";
    case "airtime":
      return typeof value.phone === "string";
    default:
      return false;
  }
}

export function isLedger(value: unknown): value is Ledger {
  return (
    isRecord(value) &&
    typeof value.owner === "string" &&
    typeof value.balance === "number" &&
    Number.isFinite(value.balance) &&
    Array.isArray(value.transactions) &&
    value.transactions.every(isTransaction)
  );
}

export async function loadLedger(file: string): Promise<Ledger> {
  try {
    const content = await readFile(file, "utf8");
    const parsed: unknown = JSON.parse(content);

    if (!isLedger(parsed)) {
      throw new Error("Ledger file is corrupted or has an invalid structure");
    }

    return parsed;
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return { owner: "me", balance: 0, transactions: [] };
    }

    throw error;
  }
}

export async function saveLedger(
  file: string,
  ledger: Ledger
): Promise<void> {
  await writeFile(file, `${JSON.stringify(ledger, null, 2)}\\n`, "utf8");
}
