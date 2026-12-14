import Link from 'next/link';
import { HiCheckCircle, HiClock } from 'react-icons/hi';
import { confirmPayment } from '@/lib/orders';
import ClearCart from './ClearCart';

export const dynamic = 'force-dynamic';

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  const { session_id: sessionId } = await searchParams;

  let paid = false;
  if (typeof sessionId === 'string') {
    try {
      paid = await confirmPayment(sessionId);
    } catch (err) {
      console.error('Could not confirm payment', err);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 min-h-[60vh] flex flex-col items-center justify-center text-center">
      {paid ? (
        <>
          <ClearCart />
          <HiCheckCircle className="text-green-500 text-7xl mb-6" />
          <h1 className="text-3xl font-bold mb-3">Payment Successful!</h1>
          <p className="text-gray-500 mb-8 max-w-md">
            Thank you for your order. You can follow it in My Orders.
          </p>
        </>
      ) : (
        <>
          <HiClock className="text-yellow-500 text-7xl mb-6" />
          <h1 className="text-3xl font-bold mb-3">We Couldn&apos;t Confirm Your Payment Yet</h1>
          <p className="text-gray-500 mb-8 max-w-md">
            If you completed the payment, refresh this page in a moment. Please don&apos;t pay again
            until you have checked My Orders.
          </p>
        </>
      )}
      <div className="flex gap-3">
        <Link href="/orders" className="btn-primary">View My Orders</Link>
        <Link href="/products" className="btn-outline">Continue Shopping</Link>
      </div>
    </div>
  );
}
