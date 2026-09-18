import Head from 'next/head';
import Link from 'next/link';
import { FiHome, FiSearch, FiArrowLeft } from 'react-icons/fi';

const quickLinks = [
  { href: '/properties?listingType=sale', label: 'Buy' },
  { href: '/properties?listingType=rent', label: 'Rent' },
  { href: '/projects', label: 'Projects' },
  { href: '/auction', label: 'Auctions' },
  { href: '/magazine', label: 'Magazine' },
  { href: '/contact', label: 'Contact' },
];

export default function NotFoundPage() {
  return (
    <>
      <Head><title>Page Not Found · Realto</title></Head>
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 rounded-2xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center mx-auto mb-6">
          <FiHome size={36} />
        </div>
        <p className="text-6xl md:text-7xl font-bold text-brand-600 tracking-tight">404</p>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mt-4 mb-3">This page has moved out</h1>
        <p className="text-slate-500 dark:text-[#B4BFBA] max-w-md mx-auto mb-8">
          The page you&apos;re looking for doesn&apos;t exist or may have been relocated. Let&apos;s help you find your way home.
        </p>

        <div className="flex flex-wrap gap-3 justify-center mb-10">
          <Link href="/" className="flex items-center gap-2 px-6 py-3 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition">
            <FiHome size={16} /> Back to Home
          </Link>
          <Link href="/properties?listingType=sale" className="flex items-center gap-2 px-6 py-3 border border-slate-200 dark:border-white/5 text-slate-700 dark:text-[#F5F7F6] rounded-lg font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition dark:bg-[var(--rt-bg-page)]">
            <FiSearch size={16} /> Browse Properties
          </Link>
        </div>

        <div className="pt-8 border-t border-slate-200 dark:border-white/5">
          <p className="text-sm text-slate-400 mb-3">Or jump to a popular section</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {quickLinks.map((l) => (
              <Link key={l.href} href={l.href} className="px-4 py-1.5 text-sm rounded-full bg-slate-100 dark:bg-[#14223A] text-slate-600 dark:text-[#B4BFBA] hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-900/20 transition">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
