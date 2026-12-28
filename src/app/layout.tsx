import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/layout/Providers';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CompareBar } from '@/components/layout/CompareBar';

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
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400..800&family=Noto+Sans+Thai:wght@400..700&display=swap"
          rel="stylesheet"
        />
      </head>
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
