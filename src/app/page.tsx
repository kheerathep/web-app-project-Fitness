import Link from 'next/link';

export default function HomePage() {
  return (
    <section className="mx-auto flex max-w-5xl flex-col items-start gap-6 px-4 py-24 sm:px-6 lg:px-8">
      <span className="rounded-full bg-red-600/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-red-600">
        NakhonFit v2 Foundation
      </span>
      <h1 className="text-4xl font-extrabold tracking-tight text-neutral-950 sm:text-6xl">
        Train where the city <span className="text-red-600">moves.</span>
      </h1>
      <p className="max-w-2xl text-base text-neutral-600 sm:text-lg">
        Foundation scaffold ready: Next.js 15 App Router, MongoDB/Mongoose models, Auth.js v5,
        TH/EN/CN i18n, and 16 normalized Nakhon Pathom gyms.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/explore"
          className="rounded-full bg-neutral-950 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-red-600"
        >
          Explore Gyms
        </Link>
        <Link
          href="/map"
          className="rounded-full border border-neutral-300 bg-white px-6 py-3 text-sm font-bold text-neutral-900 transition-colors hover:border-neutral-950"
        >
          Open Map
        </Link>
      </div>
    </section>
  );
}
