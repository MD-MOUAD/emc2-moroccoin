/**
 * Converts a decimal amount (e.g. 50.75 MAD) to cents (e.g. 5075)
 */
export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

/**
 * Converts an integer amount in cents (e.g. 5075) back to MAD (e.g. 50.75)
 */
export function fromCents(cents: number): number {
  return cents / 100;
}
