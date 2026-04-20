import { getAllProducts } from '@/lib/products';
import HomeClient from './HomeClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const products = await getAllProducts();
  return <HomeClient products={products} />;
}
