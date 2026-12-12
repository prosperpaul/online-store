// The only place shipping rules are defined. The cart, the Stripe charge and
// every "free delivery" message all read from here. Amounts are in dollars.
export const SHIPPING_FEE = 50;
export const FREE_SHIPPING_OVER = 140;

export const FREE_SHIPPING_TEXT = `Free delivery on orders over $${FREE_SHIPPING_OVER}`;

export function getShippingFee(subtotal: number): number {
  // Compare in cents so floating point noise can't tip an order over the limit.
  return Math.round(subtotal * 100) > FREE_SHIPPING_OVER * 100 ? 0 : SHIPPING_FEE;
}
