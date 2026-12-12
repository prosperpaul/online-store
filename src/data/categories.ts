export interface Category {
  name: string;
  image: string;
}

// Single source of truth for category order and artwork.
// `name` must match `Product.category` in the database.
export const categories: Category[] = [
  { name: 'Phones', image: '/images/products/iphone-13-pro.webp' },
  { name: 'Electronics', image: '/images/products/macbook-pro-14.webp' },
  { name: 'Audio', image: '/images/products/airpods-max.webp' },
  { name: 'Gaming', image: '/images/image 63.png' },
  { name: 'Watches', image: '/images/products/leather-watch.webp' },
  { name: 'Fashion', image: '/images/products/handbag-black.webp' },
  { name: 'Beauty', image: '/images/products/red-lipstick.webp' },
  { name: 'Furniture', image: '/images/products/sofa.webp' },
  { name: 'Home', image: '/images/products/table-lamp.webp' },
  { name: 'Sports', image: '/images/products/basketball.webp' },
  { name: 'Pets', image: '/images/products/cat-food.webp' },
  { name: 'Toys', image: '/images/toy-car.png' },
];

export const categoryHref = (name: string) =>
  `/products?category=${encodeURIComponent(name)}`;

/**
 * Categories that actually have products, in display order, with counts.
 * A category missing from the list above is still included, using the image
 * of its first product.
 */
export function getActiveCategories(
  products: { category: string; image: string }[],
): (Category & { count: number })[] {
  const active = new Map<string, Category & { count: number }>();
  for (const p of products) {
    const entry = active.get(p.category);
    if (entry) {
      entry.count++;
    } else {
      const known = categories.find((c) => c.name === p.category);
      active.set(p.category, { name: p.category, image: known?.image ?? p.image, count: 1 });
    }
  }
  const order = (name: string) => {
    const i = categories.findIndex((c) => c.name === name);
    return i === -1 ? categories.length : i;
  };
  return Array.from(active.values()).sort((a, b) => order(a.name) - order(b.name));
}
