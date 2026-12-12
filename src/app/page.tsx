import { getAllProducts, getBestSellerIds } from '@/lib/products';
import HomeClient from './HomeClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [products, bestSellerIds] = await Promise.all([getAllProducts(), getBestSellerIds(4)]);
  return <HomeClient products={products} bestSellerIds={bestSellerIds} />;
}
