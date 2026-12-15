import { prisma } from './prisma';
import { PURCHASED_STATUSES } from './reviews';
import type { Product } from '../types/product';

type DbProduct = {
  id: string;
  name: string;
  price: number;
  originalPrice: number | null;
  image: string;
  rating: number;
  reviews: number;
  category: string;
  description: string | null;
  inStock: boolean;
  colors: string[];
  isNew: boolean;
};

function toProduct(p: DbProduct): Product {
  return {
    id: p.id,
    name: p.name,
    price: p.price,
    originalPrice: p.originalPrice ?? undefined,
    image: p.image,
    rating: p.rating,
    reviews: p.reviews,
    category: p.category,
    description: p.description ?? undefined,
    inStock: p.inStock,
    colors: p.colors.length > 0 ? p.colors : undefined,
    isNew: p.isNew || undefined,
  };
}

export async function getAllProducts(): Promise<Product[]> {
  const products = await prisma.product.findMany({
    where: { archived: false },
    orderBy: { createdAt: 'asc' },
  });
  return products.map(toProduct);
}

/** Product ids ordered by units sold in paid orders, best first. */
export async function getBestSellerIds(limit: number): Promise<string[]> {
  const sold = await prisma.orderItem.groupBy({
    by: ['productId'],
    where: { order: { status: { in: [...PURCHASED_STATUSES] } } },
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: 'desc' } },
    take: limit,
  });
  return sold.map((s) => s.productId);
}

export async function getProductById(id: string): Promise<Product | null> {
  const product = await prisma.product.findUnique({ where: { id } });
  return product && !product.archived ? toProduct(product) : null;
}

export async function getProductsByCategory(category: string): Promise<Product[]> {
  const products = await prisma.product.findMany({
    where: { category, archived: false },
    orderBy: { createdAt: 'asc' },
  });
  return products.map(toProduct);
}
