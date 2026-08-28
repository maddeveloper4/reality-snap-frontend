import Head from 'next/head';
import Link from 'next/link';
import { FiCompass, FiTool, FiUser, FiBriefcase, FiShield } from 'react-icons/fi';

const groups = [
  {
    icon: FiCompass,
    title: 'Explore',
    links: [
      { href: '/properties?listingType=sale', label: 'Properties for Sale' },
      { href: '/properties?listingType=rent', label: 'Properties for Rent' },
      { href: '/projects', label: 'New Projects' },
      { href: '/builders', label: 'Builders & Developers' },
      { href: '/brokers', label: 'Brokers & Agents' },
      { href: '/vendors', label: 'Service Vendors' },
      { href: '/auction', label: 'Property Auctions' },
      { href: '/magazine', label: 'Magazine & Insights' },
    ],
  },
  {
    icon: FiTool,
    title: 'Tools & Insights',
    links: [
      { href: '/ai/emi-calculator', label: 'EMI Calculator' },
      { href: '/ai/affordability', label: 'Affordability Calculator' },
      { href: '/compare', label: 'Compare Properties' },
      { href: '/saved', label: 'Saved Properties' },
      { href: '/saved-searches', label: 'Saved Searches' },
    ],
  },
  {
    icon: FiUser,
    title: 'Your Account',
    links: [
      { href: '/auth/login', label: 'Sign In' },
      { href: '/auth/register', label: 'Create Account' },
      { href: '/dashboard', label: 'Dashboard' },
      { href: '/dashboard/create-listing', label: 'Post a Listing' },
      { href: '/dashboard/listings', label: 'My Listings' },
      { href: '/dashboard/leads', label: 'My Leads' },
      { href: '/dashboard/subscription', label: 'Subscription' },
      { href: '/profile', label: 'My Profile' },
      { href: '/notifications', label: 'Notifications' },
      { href: '/dashboard/settings', label: 'Account Settings' },
    ],
  },
  {
    icon: FiBriefcase,
    title: 'Company',
    links: [
      { href: '/about', label: 'About Us' },
      { href: '/careers', label: 'Careers' },
      { href: '/contact', label: 'Contact Us' },
    ],
  },
  {
    icon: FiShield,
    title: 'Legal',
    links: [
      { href: '/terms', label: 'Terms of Service' },
      { href: '/privacy', label: 'Privacy Policy' },
      { href: '/cookies', label: 'Cookie Policy' },
    ],
  },
];

export default function SitemapPage() {
  return (
    <>
      <Head><title>Sitemap · Reality Snap</title></Head>
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">Sitemap</h1>
          <p className="text-slate-500 dark:text-slate-400 max-w-xl">A complete directory of every section of Reality Snap. Find exactly what you&apos;re looking for.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map((g) => (
            <div key={g.title} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg bg-brand-50 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center">
                  <g.icon size={18} />
                </div>
                <h2 className="font-semibold text-slate-900 dark:text-white">{g.title}</h2>
              </div>
              <ul className="space-y-2.5">
                {g.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-slate-600 dark:text-slate-300 hover:text-brand-600 dark:hover:text-brand-400 transition">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
