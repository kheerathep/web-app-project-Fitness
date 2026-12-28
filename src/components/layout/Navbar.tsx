'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
  Building2,
  ChevronDown,
  Dumbbell,
  LogOut,
  Menu,
  Scale,
  ShieldCheck,
  Ticket,
  User,
  X,
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCompare } from '@/contexts/CompareContext';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const { t } = useLanguage();
  const { ids: compareIds } = useCompare();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navLinks = [
    { href: '/', label: t.nav.home },
    { href: '/explore', label: t.nav.explore },
    { href: '/map', label: t.nav.map },
    { href: '/compare', label: t.nav.compare, badge: compareIds.length || undefined },
    { href: '/bookings/track', label: t.nav.trackBooking },
  ];

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const role = session?.user?.role;
  const userName = session?.user?.name || session?.user?.email || 'Member';

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-950 text-white transition-colors group-hover:bg-red-600">
            <Dumbbell className="h-5 w-5" />
          </span>
          <div className="leading-none">
            <span className="block text-lg font-extrabold tracking-tight text-neutral-950">
              NAKHON<span className="text-red-600">FIT</span>
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-widest text-neutral-500 sm:block">
              Nakhon Pathom
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
                isActive(link.href)
                  ? 'bg-neutral-950 text-white'
                  : 'text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950'
              }`}
            >
              {link.label}
              {link.badge ? (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
                  {link.badge}
                </span>
              ) : null}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <LanguageSwitcher />

          {status === 'authenticated' && session?.user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-sm font-semibold text-neutral-900 transition-colors hover:border-neutral-400"
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white uppercase">
                  {userName.charAt(0)}
                </span>
                <span className="max-w-28 truncate">{userName}</span>
                <ChevronDown className="h-4 w-4 text-neutral-500" />
              </button>

              {userMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-56 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-xl"
                  role="menu"
                >
                  <div className="border-b border-neutral-100 px-3 py-2">
                    <p className="truncate text-sm font-bold text-neutral-950">{userName}</p>
                    <p className="truncate text-xs text-neutral-500">{session.user.email}</p>
                    <span className="mt-1 inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-neutral-700">
                      {role}
                    </span>
                  </div>

                  <Link
                    href="/account"
                    className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950"
                    role="menuitem"
                  >
                    <User className="h-4 w-4" />
                    {t.nav.account}
                  </Link>

                  {(role === 'GYM_OWNER' || role === 'ADMIN') && (
                    <Link
                      href="/partner"
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950"
                      role="menuitem"
                    >
                      <Building2 className="h-4 w-4" />
                      {t.nav.partnerPortal}
                    </Link>
                  )}

                  {role === 'ADMIN' && (
                    <Link
                      href="/admin"
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                      role="menuitem"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      {t.nav.adminDashboard}
                    </Link>
                  )}

                  <Link
                    href="/bookings/track"
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950"
                    role="menuitem"
                  >
                    <Ticket className="h-4 w-4" />
                    {t.nav.trackBooking}
                  </Link>

                  <div className="my-1 border-t border-neutral-100" />
                  <button
                    type="button"
                    onClick={() => signOut({ callbackUrl: '/' })}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 hover:text-red-600"
                    role="menuitem"
                  >
                    <LogOut className="h-4 w-4" />
                    {t.nav.logout}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-neutral-800 transition-colors hover:bg-neutral-100"
              >
                {t.nav.login}
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700"
              >
                {t.nav.register}
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-2 md:hidden">
          <LanguageSwitcher />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-200 text-neutral-900 hover:bg-neutral-100"
            aria-label={t.nav.menu}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-semibold ${
                  isActive(link.href)
                    ? 'bg-neutral-950 text-white'
                    : 'text-neutral-800 hover:bg-neutral-100'
                }`}
              >
                <span>{link.label}</span>
                {link.badge ? (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[11px] font-bold text-white">
                    {link.badge}
                  </span>
                ) : null}
              </Link>
            ))}
            <Link
              href="/api-docs"
              className="flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-100"
            >
              <Scale className="h-4 w-4" />
              {t.nav.apiDocs}
            </Link>
          </nav>

          <div className="mt-4 border-t border-neutral-200 pt-4">
            {status === 'authenticated' && session?.user ? (
              <div className="flex flex-col gap-1">
                <p className="px-3.5 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  {userName} · {role}
                </p>
                <Link
                  href="/account"
                  className="rounded-lg px-3.5 py-2.5 text-sm font-semibold text-neutral-800 hover:bg-neutral-100"
                >
                  {t.nav.account}
                </Link>
                {(role === 'GYM_OWNER' || role === 'ADMIN') && (
                  <Link
                    href="/partner"
                    className="rounded-lg px-3.5 py-2.5 text-sm font-semibold text-neutral-800 hover:bg-neutral-100"
                  >
                    {t.nav.partnerPortal}
                  </Link>
                )}
                {role === 'ADMIN' && (
                  <Link
                    href="/admin"
                    className="rounded-lg px-3.5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                  >
                    {t.nav.adminDashboard}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: '/' })}
                  className="mt-1 rounded-lg px-3.5 py-2.5 text-left text-sm font-semibold text-neutral-700 hover:bg-neutral-100"
                >
                  {t.nav.logout}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  className="rounded-full border border-neutral-300 px-4 py-2.5 text-center text-sm font-semibold text-neutral-900"
                >
                  {t.nav.login}
                </Link>
                <Link
                  href="/register"
                  className="rounded-full bg-red-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  {t.nav.register}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
