import { calculateFee } from "./fees.js";
import type { Ledger, NewTransaction, Transaction } from "./types.js";

export function createLedger(owner: string): Ledger {
  return {
    owner,
    balance: 0,
    transactions: []
  };
}

export function addTransaction(
  ledger: Ledger,
  input: NewTransaction
): Transaction {
  const fee = calculateFee(input.amount, input.type);
  const common = {
    id: `${Date.now()}-${ledger.transactions.length + 1}`,
    amount: input.amount,
    fee,
    date: input.date ?? new Date().toISOString(),
    ...(input.note ? { note: input.note } : {})
  };

  let transaction: Transaction;

  switch (input.type) {
    case "send":
      transaction = { ...common, type: "send", contact: input.contact };
      break;
    case "receive":
      transaction = { ...common, type: "receive", contact: input.contact };
      break;
    case "withdraw":
      transaction = { ...common, type: "withdraw", agentCode: input.agentCode };
      break;
    case "airtime":
      transaction = { ...common, type: "airtime", phone: input.phone };
      break;
  }

  ledger.transactions.push(transaction);

  if (transaction.type === "receive") {
    ledger.balance += transaction.amount;
  } else {
    ledger.balance -= transaction.amount + transaction.fee;
  }

  return transaction;
}

export function getByContact(
  ledger: Ledger,
  contact: string
): Transaction[] {
  const normalizedContact = contact.trim().toLowerCase();

  return ledger.transactions.filter((transaction) => {
    if (transaction.type !== "send" && transaction.type !== "receive") {
      return false;
    }

    return transaction.contact.toLowerCase() === normalizedContact;
  });
}

export function getTransactionsByType(
  ledger: Ledger,
  type: Transaction["type"]
): Transaction[] {
  return ledger.transactions.filter(
    (transaction) => transaction.type === type
  );
}
