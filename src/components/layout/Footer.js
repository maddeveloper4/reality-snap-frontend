'use client';
import Link from 'next/link';
import { FiMail, FiPhone, FiMapPin } from 'react-icons/fi';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin, FaYoutube } from 'react-icons/fa';
import Logo from '@/components/layout/Logo';

const footerLinks = {
  'Properties': [
    { href: '/properties?listingType=buy', label: 'Buy Property' },
    { href: '/properties?listingType=rent', label: 'Rent Property' },
    { href: '/properties?propertyType=commercial', label: 'Commercial' },
    { href: '/properties?propertyType=land', label: 'Land & Plots' },
    { href: '/projects', label: 'New Projects' },
    { href: '/auction', label: 'Auction Properties' },
  ],
  'Services': [
    { href: '/vendors', label: 'Find Vendors' },
    { href: '/builders', label: 'Builder Directory' },
    { href: '/magazine', label: 'Magazine' },
    { href: '/magazine?category=buyer_guides', label: 'Buyer Guides' },
    { href: '/ai/emi-calculator', label: 'EMI Calculator' },
    { href: '/ai/affordability', label: 'Affordability Check' },
  ],
  'Company': [
    { href: '/about', label: 'About Us' },
    { href: '/contact', label: 'Contact Us' },
    { href: '/careers', label: 'Careers' },
    { href: '/privacy', label: 'Privacy Policy' },
    { href: '/terms', label: 'Terms & Conditions' },
    { href: '/sitemap', label: 'Sitemap' },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-ice-50 dark:bg-[#08182f] text-ink-500 dark:text-slate-400">
      <div className="max-w-7xl mx-auto px-4 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex mb-4" aria-label="Reality Snap home">
              <Logo size={36} textClassName="text-ink-900 dark:text-white" accentClassName="text-brand-500" />
            </Link>
            <p className="text-sm text-ink-400 dark:text-slate-400 mb-5 max-w-sm leading-relaxed">
              Hyderabad&apos;s comprehensive real estate marketplace. Find your dream property, connect with agents, explore new projects, and make informed investment decisions with AI-powered insights.
            </p>
            <div className="space-y-2.5 text-sm text-ink-500 dark:text-slate-400">
              <div className="flex items-center gap-2.5"><FiMapPin size={15} className="text-ink-300" /> <span>Hyderabad, Telangana, India</span></div>
              <a href="mailto:info@realitysnap.com" className="flex items-center gap-2.5 hover:text-brand-600"><FiMail size={15} className="text-ink-300" /> <span>info@realitysnap.com</span></a>
              <a href="tel:+919550100002" className="flex items-center gap-2.5 hover:text-brand-600"><FiPhone size={15} className="text-ink-300" /> <span>+91 9550100002</span></a>
            </div>
            <div className="flex gap-4 mt-5 text-ink-400">
              <a href="#" aria-label="Facebook" className="hover:text-brand-600 transition-colors"><FaFacebook size={17} /></a>
              <a href="#" aria-label="Twitter" className="hover:text-brand-600 transition-colors"><FaTwitter size={17} /></a>
              <a href="#" aria-label="Instagram" className="hover:text-brand-600 transition-colors"><FaInstagram size={17} /></a>
              <a href="#" aria-label="LinkedIn" className="hover:text-brand-600 transition-colors"><FaLinkedin size={17} /></a>
              <a href="#" aria-label="YouTube" className="hover:text-brand-600 transition-colors"><FaYoutube size={17} /></a>
            </div>
          </div>

          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="font-semibold text-ink-900 dark:text-white mb-4">{title}</h3>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-ink-400 dark:text-slate-400 hover:text-brand-600 transition-colors">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-ink-200/70 dark:border-white/10 mt-12 pt-7 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-ink-400 dark:text-slate-500">&copy; {new Date().getFullYear()} Reality Snap. All rights reserved.</p>
          <div className="flex gap-6 text-sm text-ink-400 dark:text-slate-500">
            <Link href="/privacy" className="hover:text-brand-600">Privacy</Link>
            <Link href="/terms" className="hover:text-brand-600">Terms</Link>
            <Link href="/cookies" className="hover:text-brand-600">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
