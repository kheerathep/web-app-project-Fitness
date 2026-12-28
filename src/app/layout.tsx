import type { Metadata } from 'next';
import { Manrope, Noto_Sans_Thai } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/layout/Providers';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CompareBar } from '@/components/layout/CompareBar';

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-manrope',
  display: 'swap',
});

const notoSansThai = Noto_Sans_Thai({
  subsets: ['thai'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-thai',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'NakhonFit — Discover & Compare Gyms in Nakhon Pathom',
  description:
    'Editorial guide to gyms, fitness studios, and 24-hour clubs across Nakhon Pathom. Compare pricing, explore live maps, read reviews, and book trial passes.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${manrope.variable} ${notoSansThai.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-[#F9FAFB] text-[#0A0A0A] antialiased">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <CompareBar />
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
