// Formatting helpers for financial figures.

/** Format a USD amount as compact millions, e.g. 3_900_000 -> "$3.9m". */
export function usdMillions(value: number): string {
  const millions = value / 1_000_000;
  // Show one decimal only when it carries information.
  const formatted =
    Number.isInteger(millions) ? millions.toFixed(0) : millions.toFixed(1);
  return `$${formatted}m`;
}

/** Format a USD amount in full, e.g. 3_900_000 -> "$3,900,000". */
export function usdFull(value: number): string {
  return `$${value.toLocaleString("en-US")}`;
}

/** Format a percentage, showing one decimal only when needed, e.g. 13 -> "13%". */
export function pct(value: number): string {
  const formatted =
    Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1);
  return `${formatted}%`;
}
