import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { prisma } from '@/lib/prisma';
import Notice from '../../Notice';
import ProductForm from '../ProductForm';
import { getProductFormOptions } from '../options';

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const [{ id }, { error }] = await Promise.all([params, searchParams]);
  const [product, options] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    getProductFormOptions(),
  ]);
  if (!product) notFound();

  return (
    <div>
      <Link href="/admin/products" className="text-sm text-gray-500 hover:text-black">← All products</Link>
      <h2 className="text-xl font-bold mt-2 mb-1">Edit Product</h2>
      <p className="text-sm text-gray-500 mb-6">
        {product.reviews > 0
          ? `Rated ${product.rating} from ${product.reviews} ${product.reviews === 1 ? 'review' : 'reviews'}.`
          : 'No reviews yet.'}
      </p>
      {error && <Notice tone="error">{error}</Notice>}
      <ProductForm values={product} {...options} />
    </div>
  );
}
