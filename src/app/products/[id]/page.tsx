import Link from 'next/link';
import { getProductById, getProductsByCategory } from '@/lib/products';
import { getProductReviews, getUserReview, hasPurchased } from '@/lib/reviews';
import { getCurrentUser } from '@/lib/user';
import type { ReviewAccess } from '@/types/review';
import ProductDetailClient from './ProductDetailClient';
import ReviewsSection from './ReviewsSection';

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 md:px-8 min-h-[60vh] flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
        <Link href="/products" className="btn-primary">Back to Products</Link>
      </div>
    );
  }

  const [sameCategory, reviews, user] = await Promise.all([
    getProductsByCategory(product.category),
    getProductReviews(product.id),
    getCurrentUser(),
  ]);
  const [purchased, ownReview] = user
    ? await Promise.all([hasPurchased(user.id, product.id), getUserReview(user.id, product.id)])
    : [false, null];
  const access: ReviewAccess = !user ? 'signed-out' : purchased ? 'allowed' : 'not-purchased';
  const relatedProducts = sameCategory.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <ProductDetailClient key={product.id} product={product} relatedProducts={relatedProducts}>
      <ReviewsSection
        productId={product.id}
        rating={product.rating}
        reviewCount={product.reviews}
        reviews={reviews}
        access={access}
        ownReview={ownReview}
      />
    </ProductDetailClient>
  );
}
