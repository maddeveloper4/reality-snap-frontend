import Head from 'next/head';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

const LAST_UPDATED = 'June 1, 2026';

const cookieTypes = [
  {
    name: 'Essential Cookies',
    desc: 'Required for the Platform to function. They enable core features such as signing in, keeping you authenticated, and remembering your security preferences. These cannot be switched off.',
    examples: 'Authentication token, session ID, theme preference',
  },
  {
    name: 'Performance & Analytics',
    desc: 'Help us understand how visitors interact with the Platform by collecting aggregated, anonymous usage data. This lets us improve performance and the overall experience.',
    examples: 'Page views, search interactions, feature usage',
  },
  {
    name: 'Functional Cookies',
    desc: 'Remember choices you make — such as language (English / Telugu), saved filters, and display preferences — to provide a more personalised experience.',
    examples: 'Language selection, saved search filters, layout choices',
  },
  {
    name: 'Preference Cookies',
    desc: 'Store non-essential settings that make the Platform more convenient, such as recently viewed properties and dismissed notifications.',
    examples: 'Recently viewed listings, dismissed banners',
  },
];

const sections = [
  {
    title: 'What Are Cookies?',
    body: [
      'Cookies are small text files placed on your device when you visit a website. They are widely used to make websites work efficiently, remember your preferences, and provide information to site owners.',
      'Realto uses cookies and similar technologies (such as local storage) to deliver and improve our services.',
    ],
  },
  {
    title: 'How We Use Cookies',
    body: [
      'We use cookies to keep you signed in, remember your preferences, understand how the Platform is used, and personalise the content and listings you see.',
    ],
  },
  {
    title: 'Managing Cookies',
    body: [
      'Most web browsers allow you to control cookies through their settings. You can delete existing cookies, block future cookies, or be notified when a cookie is set.',
      'Please note that disabling essential cookies may affect the functionality of the Platform, including your ability to sign in and use core features.',
    ],
  },
  {
    title: 'Third-Party Cookies',
    body: [
      'Some cookies may be set by trusted third-party services we use, such as payment processors and analytics providers. These parties have their own privacy and cookie policies.',
    ],
  },
  {
    title: 'Updates to This Policy',
    body: [
      'We may update this Cookie Policy from time to time to reflect changes in technology or regulation. Any changes will be posted on this page with a revised date.',
    ],
  },
];

export default function CookiesPage() {
  return (
    <>
      <Head><title>Cookie Policy · Realto</title></Head>
      <div className="max-w-3xl mx-auto px-4 py-12">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 dark:text-[#B4BFBA] dark:hover:text-[#F5F7F6] mb-6 transition-colors">
          <ArrowLeft size={16} />
          Back to Home
        </Link>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-2">Cookie Policy</h1>
        <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mb-10">Last updated: {LAST_UPDATED}</p>

        {/* Cookie categories */}
        <div className="grid sm:grid-cols-2 gap-4 mb-12">
          {cookieTypes.map((c) => (
            <div key={c.name} className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-5">
              <h3 className="font-semibold text-slate-900 dark:text-[#F5F7F6] mb-2">{c.name}</h3>
              <p className="text-sm text-slate-500 dark:text-[#B4BFBA] leading-relaxed mb-3">{c.desc}</p>
              <p className="text-xs text-slate-400"><span className="font-medium text-slate-500 dark:text-[#B4BFBA]">Examples:</span> {c.examples}</p>
            </div>
          ))}
        </div>

        <div className="space-y-8">
          {sections.map((s) => (
            <section key={s.title}>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] mb-3">{s.title}</h2>
              {s.body.map((p, i) => (
                <p key={i} className="text-sm text-slate-600 dark:text-[#B4BFBA] leading-relaxed mb-3">{p}</p>
              ))}
            </section>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200 dark:border-white/5 text-sm text-slate-500 dark:text-[#B4BFBA]">
          See also our <Link href="/privacy" className="text-brand-600 hover:underline">Privacy Policy</Link> and <Link href="/terms" className="text-brand-600 hover:underline">Terms of Service</Link>.
        </div>
      </div>
    </>
  );
}
