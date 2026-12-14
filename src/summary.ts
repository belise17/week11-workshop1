import type { Ledger, Transaction, TransactionType } from "./types.js";
import { formatMoney } from "./format.js";

export type LedgerSummary = {
  totalTransactions: number;
  totalSent: number;
  totalReceived: number;
  totalFees: number;
  balance: number;
  totalsByType: Record<TransactionType, number>;
  totalsByMonth: Record<string, number>;
  topContacts: Array<{ contact: string; total: number }>;
};

export function summarizeLedger(ledger: Ledger): LedgerSummary {
  const totalsByType: Record<TransactionType, number> = {
    send: 0,
    receive: 0,
    withdraw: 0,
    airtime: 0
  };
  const totalsByMonth: Record<string, number> = {};
  const contacts: Record<string, number> = {};

  let totalSent = 0;
  let totalReceived = 0;
  let totalFees = 0;

  for (const transaction of ledger.transactions) {
    totalsByType[transaction.type] += transaction.amount;
    totalFees += transaction.fee;

    const month = transaction.date.slice(0, 7);
    totalsByMonth[month] = (totalsByMonth[month] ?? 0) + transaction.amount;

    if (transaction.type === "send") {
      totalSent += transaction.amount;
      contacts[transaction.contact] =
        (contacts[transaction.contact] ?? 0) + transaction.amount;
    } else if (transaction.type === "receive") {
      totalReceived += transaction.amount;
    }
  }

  const topContacts = Object.entries(contacts)
    .map(([contact, total]) => ({ contact, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  return {
    totalTransactions: ledger.transactions.length,
    totalSent,
    totalReceived,
    totalFees,
    balance: ledger.balance,
    totalsByType,
    totalsByMonth,
    topContacts
  };
}

export function printSummary(ledger: Ledger): string {
  const summary = summarizeLedger(ledger);
  const lines = [
    `Ledger owner: ${ledger.owner}`,
    `Transactions: ${summary.totalTransactions}`,
    `Current balance: ${formatMoney(summary.balance)}`,
    `Total sent: ${formatMoney(summary.totalSent)}`,
    `Total received: ${formatMoney(summary.totalReceived)}`,
    `Total fees: ${formatMoney(summary.totalFees)}`,
    "",
    "Totals by type:"
  ];

  for (const [type, total] of Object.entries(summary.totalsByType)) {
    lines.push(`  ${type}: ${formatMoney(total)}`);
  }

  lines.push("", "Totals by month:");
  for (const [month, total] of Object.entries(summary.totalsByMonth)) {
    lines.push(`  ${month}: ${formatMoney(total)}`);
  }

  lines.push("", "Top contacts:");
  if (summary.topContacts.length === 0) {
    lines.push("  No sent transactions yet.");
  } else {
    for (const item of summary.topContacts) {
      lines.push(`  ${item.contact}: ${formatMoney(item.total)}`);
    }
  }

  return lines.join("\\n");
}

// Keeps the summary module's transaction model explicit for consumers.
export function getTransactionAmount(transaction: Transaction): number {
  return transaction.amount;
}
