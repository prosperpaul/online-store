import { prisma } from './prisma';
import type { Prisma } from '../generated/prisma/client';
import type { ProductReview } from '../types/review';

// Statuses that mean the customer has actually paid.
export const PURCHASED_STATUSES = ['PAID', 'SHIPPED', 'DELIVERED'] as const;

export async function hasPurchased(userId: string, productId: string): Promise<boolean> {
  const item = await prisma.orderItem.findFirst({
    where: {
      productId,
      order: { userId, status: { in: [...PURCHASED_STATUSES] } },
    },
    select: { id: true },
  });
  return item !== null;
}

// Reviews are public, so show "Ada L." rather than a full name.
function publicName(name: string | null): string {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (parts.length === 0) return 'Verified buyer';
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
}

export async function getProductReviews(productId: string): Promise<ProductReview[]> {
  const reviews = await prisma.review.findMany({
    where: { productId },
    orderBy: { updatedAt: 'desc' },
    take: 50,
    include: { user: { select: { name: true } } },
  });
  return reviews.map((r) => ({
    id: r.id,
    author: publicName(r.user.name),
    rating: r.rating,
    comment: r.comment,
    date: r.updatedAt.toISOString(),
  }));
}

export function getUserReview(userId: string, productId: string) {
  return prisma.review.findUnique({
    where: { userId_productId: { userId, productId } },
    select: { rating: true, comment: true },
  });
}

/** Creates or updates the user's review and recalculates the product's totals. */
export async function saveReview(
  userId: string,
  productId: string,
  rating: number,
  comment: string | null,
): Promise<void> {
  await prisma.$transaction(
    async (tx) => {
      // Lock the product so simultaneous reviews can't overwrite each other's totals.
      await tx.$queryRaw`SELECT "id" FROM "Product" WHERE "id" = ${productId} FOR UPDATE`;

      await tx.review.upsert({
        where: { userId_productId: { userId, productId } },
        create: { userId, productId, rating, comment },
        update: { rating, comment },
      });
      await recalculateTotals(tx, productId);
    },
    { maxWait: 10_000, timeout: 15_000 },
  );
}

/** Deletes a review (e.g. an abusive one) and recalculates the product's totals. */
export async function deleteReview(reviewId: string): Promise<void> {
  await prisma.$transaction(
    async (tx) => {
      const review = await tx.review.findUnique({ where: { id: reviewId }, select: { productId: true } });
      if (!review) return;
      await tx.$queryRaw`SELECT "id" FROM "Product" WHERE "id" = ${review.productId} FOR UPDATE`;
      await tx.review.delete({ where: { id: reviewId } });
      await recalculateTotals(tx, review.productId);
    },
    { maxWait: 10_000, timeout: 15_000 },
  );
}

async function recalculateTotals(tx: Prisma.TransactionClient, productId: string) {
  const totals = await tx.review.aggregate({
    where: { productId },
    _avg: { rating: true },
    _count: true,
  });
  await tx.product.update({
    where: { id: productId },
    data: {
      rating: Math.round((totals._avg.rating ?? 0) * 10) / 10,
      reviews: totals._count,
    },
  });
}
