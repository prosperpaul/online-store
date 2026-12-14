import { prisma } from './prisma';
import { stripe } from './stripe';

/**
 * Asks Stripe whether a checkout session was paid and, if so, marks its order
 * PAID and saves the delivery address. Returns whether it was paid.
 *
 * Called by both the Stripe webhook and the success page, so an order is still
 * confirmed if one of them never runs. Safe to call more than once: only
 * PENDING orders are changed, so a shipped order is never moved back to PAID.
 */
export async function confirmPayment(sessionId: string): Promise<boolean> {
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.payment_status === 'unpaid') return false;

  const shipping = session.collected_information?.shipping_details;
  const address = shipping?.address;

  await prisma.order.updateMany({
    where: { stripeSessionId: session.id, status: 'PENDING' },
    data: {
      status: 'PAID',
      shippingName: shipping?.name,
      shippingPhone: session.customer_details?.phone,
      shippingLine1: address?.line1,
      shippingLine2: address?.line2,
      shippingCity: address?.city,
      shippingState: address?.state,
      shippingPostalCode: address?.postal_code,
      shippingCountry: address?.country,
    },
  });
  return true;
}
