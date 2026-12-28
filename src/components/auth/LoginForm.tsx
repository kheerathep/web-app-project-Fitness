'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { getSession, signIn } from 'next-auth/react';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Dumbbell,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { DEMO_ACCOUNTS_UI, getRoleHomeRoute, type DemoAccountMeta } from './demoAccounts';

function RoleIcon({ role }: { role: DemoAccountMeta['role'] }) {
  if (role === 'ADMIN') return <ShieldCheck className="h-4 w-4" />;
  if (role === 'GYM_OWNER') return <Building2 className="h-4 w-4" />;
  return <User className="h-4 w-4" />;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang, t } = useLanguage();

  const rawCallback = searchParams.get('callbackUrl');
  const safeCallback =
    rawCallback && rawCallback.startsWith('/') && !rawCallback.startsWith('//')
      ? rawCallback
      : null;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoadingId, setDemoLoadingId] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(() => {
    const authErr = searchParams.get('error');
    if (authErr === 'CredentialsSignin') return 'Invalid email or password.';
    if (authErr) return 'Authentication failed. Please try again.';
    return null;
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await signIn('credentials', {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (!res || res.error) {
        setError(t.auth.invalidCredentials);
        setLoading(false);
        return;
      }

      const session = await getSession();
      const target = safeCallback || getRoleHomeRoute(session?.user?.role);
      router.push(target);
      router.refresh();
    } catch {
      setError(t.common.error);
      setLoading(false);
    }
  }

  async function handleDemoLogin(account: DemoAccountMeta) {
    setError(null);
    setDemoLoadingId(account.id);
    try {
      const res = await signIn('credentials', {
        email: account.email,
        password: account.password,
        redirect: false,
      });

      if (!res || res.error) {
        setError(t.auth.invalidCredentials);
        setDemoLoadingId(null);
        return;
      }

      router.push(account.redirectTo);
      router.refresh();
    } catch {
      setError(t.common.error);
      setDemoLoadingId(null);
    }
  }

  async function handleGoogleLogin() {
    setError(null);
    setGoogleLoading(true);
    try {
      await signIn('google', { callbackUrl: safeCallback || '/account' });
    } catch {
      setError(t.common.error);
      setGoogleLoading(false);
    }
  }

  const busy = loading || googleLoading || demoLoadingId !== null;

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
      {/* Main Form Card */}
      <div className="rounded-3xl border border-neutral-200 bg-white p-7 shadow-sm sm:p-10 lg:col-span-7">
        <div className="mb-8 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-950 text-white">
            <Dumbbell className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-red-600">
              NAKHONFIT
            </p>
            <h1 className="text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl">
              {t.auth.loginTitle}
            </h1>
          </div>
        </div>

        <p className="mb-7 text-sm leading-relaxed text-neutral-600">
          {t.auth.loginSubtitle}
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

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700"
            >
              {t.auth.email}
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={busy}
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-3 pl-10 pr-4 text-sm text-neutral-950 placeholder:text-neutral-400 transition-colors focus:border-neutral-950 focus:bg-white focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-neutral-700"
            >
              {t.auth.password}
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={busy}
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-3 pl-10 pr-4 text-sm text-neutral-950 placeholder:text-neutral-400 transition-colors focus:border-neutral-950 focus:bg-white focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-neutral-950 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t.auth.signingIn}
              </>
            ) : (
              <>
                {t.auth.signIn}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-neutral-200" />
          <span className="text-[11px] font-bold uppercase tracking-widest text-neutral-400">
            {t.auth.orDivider}
          </span>
          <span className="h-px flex-1 bg-neutral-200" />
        </div>

        {/* Google OAuth */}
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-3 rounded-full border border-neutral-300 bg-white px-6 py-3 text-sm font-bold text-neutral-900 transition-colors hover:border-neutral-950 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {googleLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
              />
            </svg>
          )}
          {t.auth.continueWithGoogle}
        </button>

        <p className="mt-7 text-center text-sm text-neutral-600">
          {t.auth.noAccount}{' '}
          <Link
            href="/register"
            className="font-bold text-red-600 underline-offset-4 hover:underline"
          >
            {t.auth.createAccount}
          </Link>
        </p>
      </div>

      {/* Quick Demo Access Column */}
      <aside className="rounded-3xl border border-neutral-900 bg-neutral-950 p-7 text-white shadow-xl sm:p-8 lg:col-span-5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-red-600/20 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-red-400">
          <Sparkles className="h-3.5 w-3.5" />
          1-Click Sandbox
        </div>
        <h2 className="mt-4 text-xl font-extrabold tracking-tight text-white">
          {t.auth.quickDemoTitle}
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-neutral-400">
          {t.auth.quickDemoSubtitle}
        </p>

        <div className="mt-6 space-y-3">
          {DEMO_ACCOUNTS_UI.map((account) => {
            const isThisLoading = demoLoadingId === account.id;
            return (
              <button
                key={account.id}
                type="button"
                onClick={() => handleDemoLogin(account)}
                disabled={busy}
                className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-neutral-800 bg-neutral-900/90 p-4 text-left transition-all hover:border-red-500 hover:bg-neutral-900 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      account.role === 'ADMIN'
                        ? 'bg-red-600 text-white'
                        : 'bg-neutral-800 text-neutral-100 group-hover:bg-white group-hover:text-neutral-950'
                    } transition-colors`}
                  >
                    <RoleIcon role={account.role} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-white">
                        {account.label[lang]}
                      </span>
                      <span className="rounded bg-neutral-800 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-neutral-300">
                        {account.role}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-neutral-400">
                      {account.description[lang]}
                    </p>
                    <p className="mt-1 truncate font-mono text-[11px] text-neutral-500">
                      {account.email}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:text-red-500">
                  {isThisLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin text-red-500" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl border border-neutral-800 bg-neutral-900/50 p-4 text-xs text-neutral-400">
          <p className="font-semibold text-neutral-200">Want to list your gym?</p>
          <p className="mt-1 leading-relaxed">
            Register a free Gym Partner account to submit listings, track trial leads, and check in visitors via QR pass.
          </p>
          <Link
            href="/register?role=GYM_OWNER"
            className="mt-2.5 inline-flex items-center gap-1 font-bold text-red-400 hover:text-red-300"
          >
            Register as Gym Partner
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </aside>
    </div>
  );
}
