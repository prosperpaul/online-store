'use client';

import SignupForm, { useSignupOffer } from './SignupForm';

/** The "free gift" block: a bold headline, a short pitch and the sign-up form. */
export default function SignupSection() {
  const offer = useSignupOffer();
  if (offer === undefined) return <div className="min-h-[340px]" aria-hidden="true" />;

  return (
    <section aria-labelledby="signup-heading" className="border-y-2 border-black">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-16 md:py-24 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-10 items-end">
        <div>
          <p className="text-sm font-semibold text-primary mb-4">{offer ? 'A gift for you' : 'Stay in the loop'}</p>
          <h2 id="signup-heading" className="text-4xl md:text-6xl font-extrabold tracking-tighter leading-[0.95]">
            {offer ? (
              <>
                {capitalise(offer)}.
                <br />
                Just say hello.
              </>
            ) : (
              <>
                New arrivals,
                <br />
                before anyone else.
              </>
            )}
          </h2>
          <p className="text-gray-600 mt-5 max-w-lg">
            {offer
              ? 'Join our list and your code appears straight away. We only email about new products and sales, and you can leave any time.'
              : 'Join our list for new products and sales. You can leave any time.'}
          </p>
        </div>
        <div className="w-full md:w-[420px]">
          <SignupForm tone="light" />
        </div>
      </div>
    </section>
  );
}

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
