import React from 'react';
import { AccountHub } from '@/components/auth/AccountHub';

export const metadata = {
  title: 'My Account · NakhonFit',
  description: 'Manage your saved gyms, trial bookings, and NakhonFit profile.',
};

export default function AccountPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <AccountHub />
    </main>
  );
}
