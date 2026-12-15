import { getAllProducts, getBestSellers } from '@/lib/products';
import HomeClient from './HomeClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [products, bestSellers] = await Promise.all([getAllProducts(), getBestSellers(5)]);
  return <HomeClient products={products} bestSellers={bestSellers} />;
}
