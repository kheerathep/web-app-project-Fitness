import React, { Suspense } from 'react';
import { AccountHub } from '@/components/auth/AccountHub';

export const metadata = {
  title: 'My Account · NakhonFit',
  description: 'Manage your saved gyms, trial bookings, and NakhonFit profile.',
};

function AccountFallback() {
  return (
    <div className="space-y-6">
      <div className="h-36 animate-pulse rounded-3xl border border-neutral-200 bg-white" />
      <div className="h-80 animate-pulse rounded-3xl border border-neutral-200 bg-white" />
    </div>
  );
}

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <Suspense fallback={<AccountFallback />}>
        <AccountHub />
      </Suspense>
    </div>
  );
}
