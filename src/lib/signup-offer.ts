import { stripe } from './stripe';

export interface SignupOffer {
  code: string;
  /** e.g. "10% off your first order" */
  text: string;
}

const TTL_MS = 10 * 60 * 1000;
let cache: { at: number; offer: SignupOffer | null } | null = null;

/**
 * The welcome discount for newsletter sign-ups, read from Stripe so the text
 * always matches what the code really gives. Set SIGNUP_PROMO_CODE to the
 * customer-facing code of an active Stripe promotion code. Returns null when
 * unset or not active, and the site then makes no discount promise.
 */
export async function getSignupOffer(): Promise<SignupOffer | null> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.offer;

  const code = process.env.SIGNUP_PROMO_CODE?.trim();
  let offer: SignupOffer | null = null;
  if (code) {
    try {
      const { data } = await stripe.promotionCodes.list({
        code,
        active: true,
        limit: 1,
        expand: ['data.promotion.coupon'],
      });
      const promo = data[0];
      const coupon = promo?.promotion.coupon;
      if (promo && coupon && typeof coupon !== 'string' && coupon.valid) {
        const amount = coupon.percent_off
          ? `${coupon.percent_off}%`
          : coupon.amount_off
            ? `$${(coupon.amount_off / 100).toFixed(coupon.amount_off % 100 ? 2 : 0)}`
            : null;
        if (amount) {
          const which = promo.restrictions.first_time_transaction ? 'your first order' : 'your order';
          const min = promo.restrictions.minimum_amount;
          const minText = min ? ` over $${(min / 100).toFixed(0)}` : '';
          offer = { code: promo.code, text: `${amount} off ${which}${minText}` };
        }
      }
    } catch (err) {
      console.error('Could not load the sign-up offer from Stripe', err);
    }
  }

  cache = { at: Date.now(), offer };
  return offer;
}
