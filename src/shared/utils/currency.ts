/**
 * Formats an integer amount in paise as Indian Rupees (INR).
 * Strips trailing ".00" for whole-rupee menu prices while preserving decimals when present.
 */
const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatINR(paise: number): string {
  const safePaise = Number.isFinite(paise) ? Math.round(paise) : 0;
  const rupees = safePaise / 100;
  return safePaise % 100 === 0
    ? inrWholeFormatter.format(rupees)
    : inrFormatter.format(rupees);
}
