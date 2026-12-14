import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { addTransaction } from "./ledger.js";
import { formatDate, formatMoney } from "./format.js";
import { loadLedger, saveLedger } from "./storage.js";
import { printSummary } from "./summary.js";
import type { NewTransaction, Transaction, TransactionType } from "./types.js";

const DATA_FILE = resolve(
  fileURLToPath(new URL("../data/transactions.json", import.meta.url))
);

function parseAmount(input: string | undefined): number {
  const amount = Number(input);

  if (!input || !Number.isInteger(amount) || amount <= 0) {
    throw new Error(
      `Invalid amount "${input ?? ""}". Use a positive whole number of RWF, e.g. 5000.`
    );
  }

  return amount;
}

function parseType(input: string | undefined): TransactionType {
  const allowedTypes = [
    "send",
    "receive",
    "withdraw",
    "airtime"
  ] as const;

  if (
    input === "send" ||
    input === "receive" ||
    input === "withdraw" ||
    input === "airtime"
  ) {
    return input;
  }

  throw new Error(`Type must be one of: ${allowedTypes.join(", ")}`);
}

function assertNever(value: never): never {
  throw new Error(`Unexpected transaction type: ${String(value)}`);
}

function printTransaction(transaction: Transaction): string {
  const common = [
    transaction.id,
    transaction.type.toUpperCase(),
    formatMoney(transaction.amount),
    `Fee: ${formatMoney(transaction.fee)}`,
    formatDate(transaction.date)
  ];

  switch (transaction.type) {
    case "send":
    case "receive":
      common.push(`Contact: ${transaction.contact}`);
      break;
    case "withdraw":
      common.push(`Agent: ${transaction.agentCode}`);
      break;
    case "airtime":
      common.push(`Phone: ${transaction.phone}`);
      break;
    default:
      assertNever(transaction);
  }

  if (transaction.note) common.push(`Note: ${transaction.note}`);
  return common.join(" | ");
}

function buildNewTransaction(
  type: TransactionType,
  amount: number,
  recipient: string | undefined,
  note: string | undefined
): NewTransaction {
  if (!recipient?.trim()) {
    throw new Error(`A contact, agent code, or phone number is required for ${type}.`);
  }

  const cleanNote = note?.trim() || undefined;

  switch (type) {
    case "send":
      return { type, amount, contact: recipient.trim(), ...(cleanNote ? { note: cleanNote } : {}) };
    case "receive":
      return { type, amount, contact: recipient.trim(), ...(cleanNote ? { note: cleanNote } : {}) };
    case "withdraw":
      return { type, amount, agentCode: recipient.trim(), ...(cleanNote ? { note: cleanNote } : {}) };
    case "airtime":
      return { type, amount, phone: recipient.trim(), ...(cleanNote ? { note: cleanNote } : {}) };
    default:
      return assertNever(type);
  }
}

async function main(): Promise<void> {
  const [command, ...args] = process.argv.slice(2);
  const ledger = await loadLedger(DATA_FILE);

  switch (command) {
    case "list": {
      if (ledger.transactions.length === 0) {
        console.log("No transactions found.");
      } else {
        for (const transaction of ledger.transactions) {
          console.log(printTransaction(transaction));
        }
      }
      console.log(`\\nBalance: ${formatMoney(ledger.balance)}`);
      break;
    }
    case "summary":
      console.log(printSummary(ledger));
      break;
    case "add": {
      const type = parseType(args[0]);
      const amount = parseAmount(args[1]);
      const transaction = buildNewTransaction(type, amount, args[2], args[3]);
      const created = addTransaction(ledger, transaction);
      await saveLedger(DATA_FILE, ledger);
      console.log("Transaction added:");
      console.log(printTransaction(created));
      console.log(`New balance: ${formatMoney(ledger.balance)}`);
      break;
    }
    default:
      console.log([
        "MoMo Ledger CLI",
        "",
        "Commands:",
        "  npm run dev -- list",
        "  npm run dev -- summary",
        "  npm run dev -- add <type> <amount> <contact|agentCode|phone> [note]",
        "",
        "Types: send, receive, withdraw, airtime"
      ].join("\\n"));
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "An unknown error occurred";
  console.error(`Error: ${message}`);
  process.exitCode = 1;
});
