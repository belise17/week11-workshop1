export function formatMoney(amount: number): string {
  return `${new Intl.NumberFormat("en-RW", {
    maximumFractionDigits: 0
  }).format(amount)} RWF`;
}

export function formatDate(date: string): string {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Invalid date";
  }

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Kigali"
  }).format(parsed);
}
