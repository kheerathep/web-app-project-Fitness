'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Dumbbell,
  Loader2,
  Lock,
  Mail,
  Phone,
  User,
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguage();

  const initialRole =
    searchParams.get('role') === 'GYM_OWNER' ? 'GYM_OWNER' : 'USER';

  const [role, setRole] = useState<'USER' | 'GYM_OWNER'>(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          role,
          phone: phone.trim() || undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || t.common.error);
        setLoading(false);
        return;
      }

      setSuccess(true);

      const signInRes = await signIn('credentials', {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (signInRes && !signInRes.error) {
        router.push(role === 'GYM_OWNER' ? '/partner' : '/account');
        router.refresh();
      } else {
        router.push('/login');
      }
    } catch {
      setError(t.common.error);
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-neutral-200 bg-white p-7 shadow-sm sm:p-10">
      <div className="mb-8 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-600 text-white">
          <Dumbbell className="h-5 w-5" />
        </span>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-500">
            NAKHONFIT
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl">
            {t.auth.registerTitle}
          </h1>
        </div>
      </div>

      <p className="mb-7 text-sm leading-relaxed text-neutral-600">
        {t.auth.registerSubtitle}
      </p>

      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{t.auth.registerSuccess}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Account Type Toggle Cards */}
        <div>
          <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-neutral-700">
            {t.auth.accountType}
          </span>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setRole('USER')}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
                role === 'USER'
                  ? 'border-neutral-950 bg-neutral-950 text-white shadow-md'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-800 hover:border-neutral-400'
              }`}
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  role === 'USER' ? 'bg-red-600 text-white' : 'bg-white text-neutral-700 border border-neutral-200'
                }`}
              >
                <User className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold">Member</p>
                <p
                  className={`mt-0.5 text-xs ${
                    role === 'USER' ? 'text-neutral-300' : 'text-neutral-500'
                  }`}
                >
                  {t.auth.roleMember}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setRole('GYM_OWNER')}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all ${
                role === 'GYM_OWNER'
                  ? 'border-red-600 bg-red-600 text-white shadow-md'
                  : 'border-neutral-200 bg-neutral-50 text-neutral-800 hover:border-neutral-400'
              }`}
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  role === 'GYM_OWNER' ? 'bg-white text-red-600' : 'bg-white text-neutral-700 border border-neutral-200'
                }`}
              >
                <Building2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold">Gym Partner</p>
                <p
                  className={`mt-0.5 text-xs ${
                    role === 'GYM_OWNER' ? 'text-red-100' : 'text-neutral-500'
                  }`}
                >
                  {t.auth.roleOwner}
                </p>
              </div>
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="register-name"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700"
            >
              {t.auth.name} *
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="register-name"
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Somchai Prasert"
                disabled={loading || success}
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-3 pl-10 pr-4 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-950 focus:bg-white focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="register-phone"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700"
            >
              {t.auth.phone}
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="register-phone"
                type="tel"
                maxLength={40}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="081-234-5678"
                disabled={loading || success}
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-3 pl-10 pr-4 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-950 focus:bg-white focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="register-email"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700"
          >
            {t.auth.email} *
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              id="register-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              disabled={loading || success}
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-3 pl-10 pr-4 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-950 focus:bg-white focus:outline-none disabled:opacity-60"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="register-password"
            className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700"
          >
            {t.auth.password} *
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              id="register-password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              disabled={loading || success}
              className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-3 pl-10 pr-4 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-neutral-950 focus:bg-white focus:outline-none disabled:opacity-60"
            />
          </div>
          <p className="mt-1.5 text-[11px] text-neutral-500">
            At least 8 characters. Keep it unique and secure.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading || success}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t.auth.creatingAccount}
            </>
          ) : (
            <>
              {t.auth.createAccount}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <p className="mt-7 text-center text-sm text-neutral-600">
        {t.auth.haveAccount}{' '}
        <Link
          href="/login"
          className="font-bold text-red-600 underline-offset-4 hover:underline"
        >
          {t.auth.signIn}
        </Link>
      </p>
    </div>
  );
}
