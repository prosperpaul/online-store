import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { prisma } from '@/lib/prisma';
import { countryName } from '@/lib/countries';
import type { OrderStatus } from '@/generated/prisma/client';
import { updateOrderStatus } from '../actions';
import Notice from '../Notice';

const STATUSES: OrderStatus[] = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

const statusColor: Record<OrderStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PAID: 'bg-green-100 text-green-800',
  SHIPPED: 'bg-blue-100 text-blue-800',
  DELIVERED: 'bg-purple-100 text-purple-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; updated?: string }>;
}) {
  await requireAdmin();
  const { status, updated } = await searchParams;
  const filter = STATUSES.find((s) => s === status);

  const [orders, counts] = await Promise.all([
    prisma.order.findMany({
      where: filter ? { status: filter } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        user: { select: { email: true, name: true } },
        items: { include: { product: { select: { name: true } } } },
      },
    }),
    prisma.order.groupBy({ by: ['status'], _count: true }),
  ]);
  const countFor = (s: OrderStatus) => counts.find((c) => c.status === s)?._count ?? 0;

  return (
    <div>
      {updated && <Notice tone="success">Order #{updated.slice(-8).toUpperCase()} updated.</Notice>}

      <div className="flex flex-wrap gap-2 mb-6" aria-label="Filter by status">
        <FilterLink href="/admin/orders" active={!filter} label="All" />
        {STATUSES.map((s) => (
          <FilterLink key={s} href={`/admin/orders?status=${s}`} active={filter === s} label={`${s} (${countFor(s)})`} />
        ))}
      </div>

      {orders.length === 0 ? (
        <p className="text-gray-500 text-sm">No orders.</p>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => {
            const ref = order.id.slice(-8).toUpperCase();
            const address = [
              order.shippingName,
              order.shippingLine1,
              order.shippingLine2,
              [order.shippingCity, order.shippingState, order.shippingPostalCode].filter(Boolean).join(', '),
              order.shippingCountry && countryName(order.shippingCountry),
              order.shippingPhone,
            ].filter(Boolean);

            return (
              <li key={order.id} className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 bg-gray-50 border-b text-sm">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xs">#{ref}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColor[order.status]}`}>
                      {order.status}
                    </span>
                    <span className="text-gray-600">{order.user.name ?? order.user.email}</span>
                    {order.user.name && <span className="text-gray-500">{order.user.email}</span>}
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-gray-500">
                      {order.createdAt.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })} UTC
                    </span>
                    <span className="font-semibold">${order.total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-[1fr_260px_220px] gap-5 p-5 text-sm">
                  <ul className="space-y-1">
                    {order.items.map((item) => (
                      <li key={item.id}>
                        {item.quantity} × {item.product.name}{' '}
                        <span className="text-gray-500">(${item.price.toFixed(2)} each)</span>
                      </li>
                    ))}
                  </ul>

                  <div>
                    <p className="font-medium mb-1">Delivery address</p>
                    {address.length > 0 ? (
                      <address className="not-italic text-gray-600 leading-relaxed break-words">
                        {address.map((line, i) => <span key={i} className="block">{line}</span>)}
                      </address>
                    ) : (
                      <p className="text-gray-500">Not collected</p>
                    )}
                  </div>

                  <form action={updateOrderStatus} className="flex md:flex-col gap-2 md:items-stretch">
                    <input type="hidden" name="id" value={order.id} />
                    <label htmlFor={`status-${order.id}`} className="sr-only">Status for order #{ref}</label>
                    <select
                      id={`status-${order.id}`}
                      name="status"
                      defaultValue={order.status}
                      className="border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-primary"
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button type="submit" className="btn-outline !px-4 !py-2 text-sm">Update Status</button>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {orders.length === 100 && <p className="text-sm text-gray-500 mt-4">Showing the latest 100 orders.</p>}
    </div>
  );
}

function FilterLink({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
        active ? 'bg-black text-white border-black' : 'border-gray-200 hover:border-gray-400'
      }`}
    >
      {label}
    </Link>
  );
}
