import Image from 'next/image';
import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { prisma } from '@/lib/prisma';
import { isRemoteImage } from '@/lib/images';
import Notice from '../Notice';

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; saved?: string }>;
}) {
  await requireAdmin();
  const { q = '', saved } = await searchParams;
  const query = q.trim();

  const products = await prisma.product.findMany({
    where: query
      ? {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { category: { contains: query, mode: 'insensitive' } },
          ],
        }
      : undefined,
    orderBy: [{ archived: 'asc' }, { createdAt: 'desc' }],
  });

  return (
    <div>
      {saved && <Notice tone="success">Saved &quot;{saved}&quot;.</Notice>}

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between mb-6">
        <form className="flex gap-2" role="search">
          <label htmlFor="admin-product-search" className="sr-only">Search products</label>
          <input
            id="admin-product-search"
            name="q"
            defaultValue={query}
            placeholder="Search name or category"
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-64 outline-none focus:border-primary"
          />
          <button type="submit" className="btn-outline !px-4 !py-2 text-sm">Search</button>
        </form>
        <Link href="/admin/products/new" className="btn-primary text-sm text-center">Add Product</Link>
      </div>

      <p className="text-sm text-gray-500 mb-3">{products.length} products</p>

      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-gray-500">
            <tr>
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium text-right">Price</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {products.map((p) => (
              <tr key={p.id} className={p.archived ? 'text-gray-400' : undefined}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="relative w-10 h-10 shrink-0 bg-secondary rounded">
                      <Image
                        src={p.image}
                        alt=""
                        fill
                        sizes="40px"
                        unoptimized={isRemoteImage(p.image)}
                        className="object-contain p-1"
                      />
                    </span>
                    <span className="font-medium">{p.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3">{p.category}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">${p.price.toFixed(2)}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {p.archived ? 'Archived' : p.inStock ? 'In stock' : (
                    <span className="text-red-600">Out of stock</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/products/${p.id}`}
                    className="text-primary font-medium hover:underline"
                    aria-label={`Edit ${p.name}`}
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
