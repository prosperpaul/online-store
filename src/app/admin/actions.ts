'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { prisma } from '@/lib/prisma';
import { parseProductForm } from '@/lib/product-form';
import { deleteReview as removeReview } from '@/lib/reviews';
import type { OrderStatus } from '@/generated/prisma/client';

const ORDER_STATUSES: OrderStatus[] = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

function refreshStore() {
  revalidatePath('/', 'layout');
}

export async function saveProduct(form: FormData) {
  await requireAdmin();
  const id = String(form.get('id') ?? '');
  const back = id ? `/admin/products/${id}` : '/admin/products/new';

  const parsed = parseProductForm(form);
  if ('error' in parsed) redirect(`${back}?error=${encodeURIComponent(parsed.error)}`);

  if (id) {
    await prisma.product.update({ where: { id }, data: parsed.data });
  } else {
    await prisma.product.create({ data: parsed.data });
  }
  refreshStore();
  redirect(`/admin/products?saved=${encodeURIComponent(parsed.data.name)}`);
}

export async function updateOrderStatus(form: FormData) {
  await requireAdmin();
  const id = String(form.get('id') ?? '');
  const status = String(form.get('status') ?? '') as OrderStatus;
  if (!id || !ORDER_STATUSES.includes(status)) redirect('/admin/orders');

  await prisma.order.update({ where: { id }, data: { status } });
  refreshStore();
  redirect(`/admin/orders?updated=${id}`);
}

export async function deleteReview(form: FormData) {
  await requireAdmin();
  const id = String(form.get('id') ?? '');
  if (id) await removeReview(id);
  refreshStore();
  redirect('/admin/reviews?deleted=1');
}
