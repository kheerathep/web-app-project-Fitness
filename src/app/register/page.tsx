import React, { Suspense } from 'react';
import { RegisterForm } from '@/components/auth/RegisterForm';

export const metadata = {
  title: 'Create Account · NakhonFit',
  description: 'Join NakhonFit as a fitness member or register as a gym partner.',
};

function RegisterSkeleton() {
  return (
    <div className="mx-auto h-[580px] max-w-2xl animate-pulse rounded-3xl border border-neutral-200 bg-white" />
  );
}

export default function RegisterPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <Suspense fallback={<RegisterSkeleton />}>
        <RegisterForm />
      </Suspense>
    </main>
  );
}
