import React from 'react';
import { PartnerPortal } from '@/components/partner/PartnerPortal';

export const metadata = {
  title: 'Partner Portal · NakhonFit',
  description: 'Manage your Nakhon Pathom gym listings, trial leads, and QR check-ins.',
};

export default function PartnerPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <PartnerPortal />
    </main>
  );
}
