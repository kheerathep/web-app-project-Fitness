import React, { Suspense } from 'react';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata = {
  title: 'Sign In · NakhonFit',
  description: 'Sign in to NakhonFit to manage favorites, trial bookings, or your gym listings.',
};

function LoginSkeleton() {
  return (
    <div className="mx-auto h-[520px] max-w-lg animate-pulse rounded-3xl border border-neutral-200 bg-white" />
  );
}

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <Suspense fallback={<LoginSkeleton />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
