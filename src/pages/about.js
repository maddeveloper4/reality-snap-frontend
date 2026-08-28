import Head from 'next/head';
import Link from 'next/link';
import { FiHome, FiSearch, FiTrendingUp, FiShield, FiUsers, FiGlobe, FiAward, FiHeart, FiCheckCircle } from 'react-icons/fi';

const offerings = [
  { icon: FiSearch, title: 'Smart Property Search', desc: 'Buy, rent, and explore residential, commercial, and land listings with powerful filters and verified details.' },
  { icon: FiTrendingUp, title: 'AI Investment Insights', desc: 'Investment scores, growth predictions, EMI and affordability tools to help you decide with confidence.' },
  { icon: FiHome, title: 'New Projects & Builders', desc: 'Discover RERA-registered projects and connect directly with reputed builders and developers.' },
  { icon: FiAward, title: 'Auctions & Vendors', desc: 'Bank and DRT property auctions, plus a curated directory of home-service vendors.' },
  { icon: FiShield, title: 'Verified & Secure', desc: 'Verified listings, legal document checks, and secure communication between buyers and sellers.' },
  { icon: FiGlobe, title: 'Built for Hyderabad', desc: 'Bilingual experience in English and Telugu, designed for the Hyderabad real estate market.' },
];

const values = [
  { icon: FiCheckCircle, title: 'Transparency', desc: 'Clear pricing, verified information, and no hidden surprises.' },
  { icon: FiUsers, title: 'People First', desc: 'Every feature is built to make property decisions simpler for real people.' },
  { icon: FiHeart, title: 'Trust', desc: 'We protect your data and only connect you with credible parties.' },
];

export default function AboutPage() {
  return (
    <>
      <Head><title>About Us · Reality Snap</title></Head>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero */}
        <div className="bg-gradient-to-br from-brand-600 to-brand-800 rounded-2xl p-8 md:p-12 text-white mb-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">About Reality Snap</h1>
          <p className="text-brand-50 max-w-2xl text-lg leading-relaxed">
            Hyderabad&apos;s comprehensive real estate marketplace — helping buyers, sellers, tenants, and investors
            find the right property and make informed decisions with AI-powered insights.
          </p>
        </div>

        {/* Mission */}
        <div className="grid md:grid-cols-2 gap-8 items-center mb-16">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Our Mission</h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
              Buying or renting a home is one of life&apos;s biggest decisions. We&apos;re on a mission to make that
              journey transparent, simple, and trustworthy — bringing listings, projects, builders, vendors,
              auctions, and market intelligence together in one place.
            </p>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              From your first search to the final handshake, Reality Snap gives you the tools and verified
              information you need at every step.
            </p>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-8">
            <div className="grid grid-cols-2 gap-6">
              {[['11+', 'Property Categories'], ['EN · తెలుగు', 'Bilingual Platform'], ['AI', 'Powered Insights'], ['100%', 'Verified Focus']].map(([stat, label]) => (
                <div key={label}>
                  <div className="text-2xl font-bold text-brand-600">{stat}</div>
                  <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* What we offer */}
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 text-center">What We Offer</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {offerings.map((o) => (
            <div key={o.title} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
              <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center mb-4">
                <o.icon size={22} />
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{o.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{o.desc}</p>
            </div>
          ))}
        </div>

        {/* Values */}
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6 text-center">Our Values</h2>
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {values.map((v) => (
            <div key={v.title} className="text-center p-6">
              <div className="w-14 h-14 rounded-full bg-brand-50 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center mx-auto mb-4">
                <v.icon size={24} />
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{v.title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">{v.desc}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-8 md:p-12 text-center border border-slate-200 dark:border-slate-700">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">Ready to find your place?</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-xl mx-auto">Start exploring verified listings, new projects, and AI-powered insights today.</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/properties" className="px-6 py-3 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition">Browse Properties</Link>
            <Link href="/contact" className="px-6 py-3 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg font-medium hover:bg-white dark:hover:bg-slate-800 transition">Contact Us</Link>
          </div>
        </div>
      </div>
    </>
  );
}
