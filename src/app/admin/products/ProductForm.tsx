import Image from 'next/image';
import Link from 'next/link';
import { isRemoteImage } from '@/lib/images';
import { saveProduct } from '../actions';

export interface ProductFormValues {
  id?: string;
  name: string;
  price: number | '';
  originalPrice: number | null;
  category: string;
  image: string;
  description: string | null;
  colors: string[];
  inStock: boolean;
  isNew: boolean;
  archived: boolean;
}

const input =
  'w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-primary';
const label = 'block text-sm font-medium mb-1';

export default function ProductForm({
  values,
  categories,
  images,
}: {
  values: ProductFormValues;
  categories: string[];
  images: string[];
}) {
  return (
    <form action={saveProduct} className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-8">
      {values.id && <input type="hidden" name="id" value={values.id} />}

      <div className="space-y-5">
        <div>
          <label htmlFor="name" className={label}>Name</label>
          <input id="name" name="name" required maxLength={120} defaultValue={values.name} className={input} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="price" className={label}>Price ($)</label>
            <input
              id="price"
              name="price"
              type="number"
              required
              min="0.01"
              step="0.01"
              defaultValue={values.price}
              className={input}
            />
          </div>
          <div>
            <label htmlFor="originalPrice" className={label}>
              Was price ($) <span className="font-normal text-gray-500">(optional)</span>
            </label>
            <input
              id="originalPrice"
              name="originalPrice"
              type="number"
              min="0.01"
              step="0.01"
              defaultValue={values.originalPrice ?? ''}
              aria-describedby="originalPrice-help"
              className={input}
            />
            <p id="originalPrice-help" className="text-xs text-gray-500 mt-1">
              Fill in to show it as a sale. The discount badge is worked out from the two prices.
            </p>
          </div>
        </div>

        <div>
          <label htmlFor="category" className={label}>Category</label>
          <input
            id="category"
            name="category"
            required
            maxLength={40}
            list="category-options"
            defaultValue={values.category}
            aria-describedby="category-help"
            className={input}
          />
          <datalist id="category-options">
            {categories.map((c) => <option key={c} value={c} />)}
          </datalist>
          <p id="category-help" className="text-xs text-gray-500 mt-1">
            Pick an existing category or type a new one.
          </p>
        </div>

        <div>
          <label htmlFor="image" className={label}>Image</label>
          <input
            id="image"
            name="image"
            required
            list="image-options"
            defaultValue={values.image}
            aria-describedby="image-help"
            className={input}
          />
          <datalist id="image-options">
            {images.map((src) => <option key={src} value={src} />)}
          </datalist>
          <p id="image-help" className="text-xs text-gray-500 mt-1">
            Pick an image already on the site, or paste an https:// link to a product photo.
          </p>
        </div>

        <div>
          <label htmlFor="description" className={label}>
            Description <span className="font-normal text-gray-500">(optional)</span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            maxLength={2000}
            defaultValue={values.description ?? ''}
            className={input}
          />
        </div>

        <div>
          <label htmlFor="colors" className={label}>
            Colours <span className="font-normal text-gray-500">(optional)</span>
          </label>
          <input
            id="colors"
            name="colors"
            defaultValue={values.colors.join(', ')}
            placeholder="red, black"
            aria-describedby="colors-help"
            className={input}
          />
          <p id="colors-help" className="text-xs text-gray-500 mt-1">
            Colour names or hex codes, separated by commas.
          </p>
        </div>

        <fieldset className="space-y-3">
          <legend className={label}>Options</legend>
          <Checkbox name="inStock" defaultChecked={values.inStock} label="In stock" hint="Out-of-stock products can't be bought." />
          <Checkbox name="isNew" defaultChecked={values.isNew} label="Show NEW badge" />
          {values.id && (
            <Checkbox
              name="archived"
              defaultChecked={values.archived}
              label="Archived"
              hint="Hides the product from the shop. Past orders keep it."
            />
          )}
        </fieldset>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-primary">{values.id ? 'Save Changes' : 'Add Product'}</button>
          <Link href="/admin/products" className="btn-outline">Cancel</Link>
        </div>
      </div>

      <aside>
        <p className={label}>Current image</p>
        <div className="relative aspect-square bg-secondary rounded-lg">
          {values.image ? (
            <Image
              src={values.image}
              alt=""
              fill
              sizes="280px"
              unoptimized={isRemoteImage(values.image)}
              className="object-contain p-6"
            />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-sm text-gray-500">
              No image yet
            </span>
          )}
        </div>
        {values.id && (
          <Link href={`/products/${values.id}`} className="inline-block mt-3 text-sm text-primary hover:underline">
            View in shop
          </Link>
        )}
      </aside>
    </form>
  );
}

function Checkbox({
  name,
  defaultChecked,
  label: text,
  hint,
}: {
  name: string;
  defaultChecked: boolean;
  label: string;
  hint?: string;
}) {
  return (
    <label className="flex items-start gap-3 text-sm cursor-pointer">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 w-4 h-4 accent-primary" />
      <span>
        {text}
        {hint && <span className="block text-xs text-gray-500">{hint}</span>}
      </span>
    </label>
  );
}
