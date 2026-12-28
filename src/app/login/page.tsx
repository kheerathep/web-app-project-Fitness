import React, { Suspense } from 'react';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata = {
  title: 'Sign In · NakhonFit',
  description: 'Sign in to NakhonFit to manage favorites, trial bookings, or your gym listings.',
};

function LoginSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="h-[520px] animate-pulse rounded-3xl border border-neutral-200 bg-white lg:col-span-7" />
      <div className="h-[460px] animate-pulse rounded-3xl bg-neutral-900/10 lg:col-span-5" />
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <Suspense fallback={<LoginSkeleton />}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
