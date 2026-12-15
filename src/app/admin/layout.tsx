import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/admin';
import AdminNav from './AdminNav';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Admin - Exclusive', robots: { index: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="text-2xl font-bold">Admin</h1>
        <AdminNav />
      </div>
      {children}
    </div>
  );
}
