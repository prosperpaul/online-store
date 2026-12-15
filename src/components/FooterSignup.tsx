'use client';

import SignupForm, { useSignupOffer } from './SignupForm';

export default function FooterSignup() {
  const offer = useSignupOffer();
  return (
    <>
      <p className="text-sm font-medium mb-3">Subscribe</p>
      <p className="text-gray-400 text-sm mb-4 min-h-5">
        {offer === undefined ? '' : offer ? `Get ${offer}` : 'Hear about new arrivals first'}
      </p>
      <SignupForm tone="dark" />
    </>
  );
}
