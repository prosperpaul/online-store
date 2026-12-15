import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { prisma } from '@/lib/prisma';
import { deleteReview } from '../actions';
import ConfirmButton from '../ConfirmButton';
import Notice from '../Notice';

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string }>;
}) {
  await requireAdmin();
  const { deleted } = await searchParams;

  const reviews = await prisma.review.findMany({
    orderBy: { updatedAt: 'desc' },
    take: 100,
    include: {
      user: { select: { email: true, name: true } },
      product: { select: { id: true, name: true } },
    },
  });

  return (
    <div>
      {deleted && <Notice tone="success">Review deleted. The product&apos;s rating has been updated.</Notice>}

      {reviews.length === 0 ? (
        <p className="text-gray-500 text-sm">No reviews yet.</p>
      ) : (
        <ul className="divide-y divide-gray-200 border border-gray-200 rounded-lg">
          {reviews.map((r) => (
            <li key={r.id} className="flex flex-col sm:flex-row gap-4 justify-between p-5 text-sm">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-1">
                  <Link href={`/products/${r.product.id}`} className="font-medium hover:underline">
                    {r.product.name}
                  </Link>
                  <span className="leading-none" role="img" aria-label={`Rated ${r.rating} out of 5`}>
                    <span className="text-yellow-400">{'★'.repeat(r.rating)}</span>
                    <span className="text-gray-300">{'★'.repeat(5 - r.rating)}</span>
                  </span>
                  <span className="text-gray-500">
                    {r.user.name ? `${r.user.name}, ` : ''}{r.user.email}
                  </span>
                  <span className="text-gray-500">
                    {r.updatedAt.toLocaleDateString('en-GB', { dateStyle: 'medium', timeZone: 'UTC' })}
                  </span>
                </div>
                {r.comment ? (
                  <p className="text-gray-600 whitespace-pre-line break-words">{r.comment}</p>
                ) : (
                  <p className="text-gray-500">No comment</p>
                )}
              </div>
              <form action={deleteReview} className="shrink-0">
                <input type="hidden" name="id" value={r.id} />
                <ConfirmButton
                  message={`Delete this review of ${r.product.name}? This can't be undone.`}
                  className="text-red-600 border border-red-200 rounded px-4 py-2 hover:bg-red-50 transition"
                >
                  Delete
                </ConfirmButton>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
