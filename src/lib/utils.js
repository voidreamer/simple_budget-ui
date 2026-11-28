import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}
const moneyFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const moneyFormatWhole = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

/**
 * Formats a number as US dollars, for example 1234.5 -> "$1,234.50".
 * Pass whole=true to drop the cents. Returns a string.
 */
export function formatMoney(value, { whole = false } = {}) {
  return (whole ? moneyFormatWhole : moneyFormat).format(Number(value));
}
