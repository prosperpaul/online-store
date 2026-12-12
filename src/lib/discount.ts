/**
 * Percentage off, worked out from the prices so a badge can never disagree
 * with them. Rounds down so a saving is never overstated. 0 means no discount.
 */
export function getDiscountPercent({
  price,
  originalPrice,
}: {
  price: number;
  originalPrice?: number;
}): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.floor(((originalPrice - price) * 100) / originalPrice);
}
