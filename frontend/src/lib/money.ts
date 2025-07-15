/**
 * Converts a decimal amount (e.g. 50.75 MAD) to cents (e.g. 5075)
 */
export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

/**
 * Converts an integer amount in cents (e.g. 5075) back to MAD (e.g. 50.75)
 */
export function formatCentsToMAD(balanceInCents: number): string {
  const dirhams = balanceInCents / 100;
  return dirhams.toLocaleString("en-MA", {
    style: "currency",
    currency: "MAD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
