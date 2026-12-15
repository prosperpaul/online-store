import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '../types/product';
import { isRemoteImage } from '@/lib/images';

export interface RankedProduct {
  product: Product;
  /** Units sold in the last 30 days; null for picks with no sales yet. */
  sold: number | null;
}

/** Big-number ranked list, in the style of an editorial "most read" list. */
export default function BestSellerList({ items }: { items: RankedProduct[] }) {
  return (
    <ol className="border-t-2 border-black">
      {items.map(({ product, sold }, i) => (
        <li key={product.id} className="border-b border-gray-300">
          <Link
            href={`/products/${product.id}`}
            className="group grid grid-cols-[3.5rem_3.5rem_1fr_auto] md:grid-cols-[7rem_4.5rem_1fr_auto_auto] items-center gap-4 md:gap-6 py-4 md:py-5"
          >
            <span className="text-3xl md:text-5xl font-extrabold tracking-tighter tabular-nums">
              {String(i + 1).padStart(2, '0')}
            </span>
            <span className="relative w-14 h-14 md:w-[4.5rem] md:h-[4.5rem] bg-secondary">
              <Image
                src={product.image}
                alt=""
                fill
                sizes="72px"
                unoptimized={isRemoteImage(product.image)}
                className="object-contain p-1.5"
              />
            </span>
            <span className="min-w-0">
              <span className="block text-lg md:text-2xl font-semibold tracking-tight truncate group-hover:underline">
                {product.name}
              </span>
              <span className="block text-sm text-gray-500">
                {product.category}
                {sold !== null && ` · ${sold} sold this month`}
              </span>
            </span>
            <span className="hidden md:block text-lg font-semibold tabular-nums">${product.price.toFixed(2)}</span>
            <span aria-hidden="true" className="text-2xl transition-transform group-hover:translate-x-1 group-hover:-translate-y-1">
              ↗
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
