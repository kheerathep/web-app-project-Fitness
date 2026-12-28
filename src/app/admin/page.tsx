import React from 'react';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

export const metadata = {
  title: 'Admin Console · NakhonFit',
  description: 'Platform analytics, gym approval queue, user role management, and review moderation.',
};

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <AdminDashboard />
    </main>
  );
}
