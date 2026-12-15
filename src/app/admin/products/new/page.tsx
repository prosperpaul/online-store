import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import Notice from '../../Notice';
import ProductForm from '../ProductForm';
import { getProductFormOptions } from '../options';

export default async function NewProductPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const { error } = await searchParams;
  const options = await getProductFormOptions();

  return (
    <div>
      <Link href="/admin/products" className="text-sm text-gray-500 hover:text-black">← All products</Link>
      <h2 className="text-xl font-bold mt-2 mb-6">Add Product</h2>
      {error && <Notice tone="error">{error}</Notice>}
      <ProductForm
        values={{
          name: '',
          price: '',
          originalPrice: null,
          category: '',
          image: '',
          description: null,
          colors: [],
          inStock: true,
          isNew: true,
          archived: false,
        }}
        {...options}
      />
    </div>
  );
}
