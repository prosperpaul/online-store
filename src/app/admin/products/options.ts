import { prisma } from '@/lib/prisma';
import { categories as defaultCategories } from '@/data/categories';

/** Category and image suggestions for the product form. */
export async function getProductFormOptions() {
  const rows = await prisma.product.findMany({ select: { category: true, image: true } });
  const categories = Array.from(
    new Set([...defaultCategories.map((c) => c.name), ...rows.map((r) => r.category)]),
  ).sort();
  const images = Array.from(new Set(rows.map((r) => r.image))).sort();
  return { categories, images };
}
