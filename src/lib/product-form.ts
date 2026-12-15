// Checks the admin product form. Runs on the server, so it can't be bypassed.

export interface ProductInput {
  name: string;
  price: number;
  originalPrice: number | null;
  category: string;
  image: string;
  description: string | null;
  colors: string[];
  inStock: boolean;
  isNew: boolean;
  archived: boolean;
}

const MAX_PRICE = 1_000_000;

function money(value: FormDataEntryValue | null): number | null {
  const text = String(value ?? '').trim();
  if (!text) return null;
  const n = Number(text);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN;
}

export function parseProductForm(form: FormData): { data: ProductInput } | { error: string } {
  const text = (key: string) => String(form.get(key) ?? '').trim();
  const name = text('name');
  const category = text('category');
  const image = text('image');
  const description = text('description');
  const price = money(form.get('price'));
  const originalPrice = money(form.get('originalPrice'));
  const colors = text('colors')
    .split(',')
    .map((c) => c.trim().toLowerCase())
    .filter(Boolean);

  if (!name || name.length > 120) return { error: 'Name is required (up to 120 characters).' };
  if (price === null || Number.isNaN(price) || price <= 0 || price > MAX_PRICE) {
    return { error: 'Price must be a number above 0.' };
  }
  if (originalPrice !== null && (Number.isNaN(originalPrice) || originalPrice <= price || originalPrice > MAX_PRICE)) {
    return { error: 'The "was" price must be higher than the price, or left empty.' };
  }
  if (!category || category.length > 40) return { error: 'Category is required (up to 40 characters).' };
  const localImage = image.startsWith('/') && !image.includes('..') && !image.startsWith('//');
  const remoteImage = /^https:\/\/[^\s]+$/i.test(image);
  if (!localImage && !remoteImage) {
    return { error: 'Image must be a path like /images/products/sofa.webp or an https:// link.' };
  }
  if (description.length > 2000) return { error: 'Description must be under 2,000 characters.' };
  if (colors.length > 8 || colors.some((c) => !/^(#[0-9a-f]{3,8}|[a-z]{3,20})$/.test(c))) {
    return { error: 'Colours must be up to 8 names or hex codes, separated by commas (e.g. red, #1a2b3c).' };
  }

  return {
    data: {
      name,
      price,
      originalPrice,
      category,
      image,
      description: description || null,
      colors,
      inStock: form.get('inStock') === 'on',
      isNew: form.get('isNew') === 'on',
      archived: form.get('archived') === 'on',
    },
  };
}
