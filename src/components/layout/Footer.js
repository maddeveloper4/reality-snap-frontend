'use client';
import Link from 'next/link';
import { FiMail, FiPhone, FiMapPin } from 'react-icons/fi';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin, FaYoutube } from 'react-icons/fa';
import Logo from '@/components/layout/Logo';
import { useLanguage } from '@/context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="bg-[#F4F6F9] dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 text-[#4B566B] dark:text-slate-400">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12">
            
          {/* Column 1: Brand & Description */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex mb-6" aria-label="Reality Snap home">
              <Logo size={32} textClassName="text-[#1D293D] dark:text-white" accentClassName="text-[#0E9B00]" />
            </Link>
            <p className="text-sm text-[#626A78] dark:text-slate-400 mb-4 max-w-sm leading-relaxed">
              {t('footer.desc')}
            </p>
            <p className="text-sm text-[#626A78] dark:text-slate-400 max-w-sm leading-relaxed">
              {t('footer.desc2')}
            </p>
          </div>

          {/* Column 2: Explore */}
          <div className="lg:col-span-2">
            <h3 className="font-semibold text-[#1D293D] dark:text-white mb-6">{t('footer.explore')}</h3>
            <ul className="space-y-3 text-sm">
              <li><Link href="/properties?listingType=sale" className="hover:text-[#0E9B00] transition-colors">{t('footer.buyProperty')}</Link></li>
              <li><Link href="/properties?listingType=rent" className="hover:text-[#0E9B00] transition-colors">{t('footer.rentProperty')}</Link></li>
              <li><Link href="/properties?propertyType=commercial" className="hover:text-[#0E9B00] transition-colors">{t('footer.commercial')}</Link></li>
              <li><Link href="/projects" className="hover:text-[#0E9B00] transition-colors">{t('footer.newProjects')}</Link></li>
              <li><Link href="/auction" className="hover:text-[#0E9B00] transition-colors">{t('footer.auctions')}</Link></li>
              <li><Link href="/builders" className="hover:text-[#0E9B00] transition-colors">{t('footer.builders')}</Link></li>
              <li><Link href="/brokers" className="hover:text-[#0E9B00] transition-colors">{t('footer.brokers')}</Link></li>
              <li><Link href="/vendors" className="hover:text-[#0E9B00] transition-colors">{t('footer.vendors')}</Link></li>
              <li><Link href="/magazine" className="hover:text-[#0E9B00] transition-colors">{t('footer.magazine')}</Link></li>
            </ul>
          </div>

          {/* Column 3: Tools */}
          <div className="lg:col-span-2">
            <h3 className="font-semibold text-[#1D293D] dark:text-white mb-6">{t('footer.tools')}</h3>
            <ul className="space-y-3 text-sm">
              <li><Link href="/ai/emi-calculator" className="hover:text-[#0E9B00] transition-colors">{t('footer.emiCalculator')}</Link></li>
              <li><Link href="/ai/affordability" className="hover:text-[#0E9B00] transition-colors">{t('footer.affordability')}</Link></li>
              <li><Link href="/compare" className="hover:text-[#0E9B00] transition-colors">{t('footer.compare')}</Link></li>
              <li><Link href="/hotspots" className="hover:text-[#0E9B00] transition-colors">{t('footer.hotspots')}</Link></li>
              <li><Link href="/properties?view=map" className="hover:text-[#0E9B00] transition-colors">{t('footer.propertyMap')}</Link></li>
              <li><Link href="/saved-searches" className="hover:text-[#0E9B00] transition-colors">{t('footer.savedSearches')}</Link></li>
              <li><Link href="/pricing" className="hover:text-[#0E9B00] transition-colors">{t('footer.pricing')}</Link></li>
            </ul>
          </div>

          {/* Column 4: Company & Contact */}
          <div className="lg:col-span-4">
            <div className="grid grid-cols-2 gap-6 mb-6">
              <div>
                <h3 className="font-semibold text-[#1D293D] dark:text-white mb-4">{t('footer.company')}</h3>
                <ul className="space-y-3 text-sm">
                  <li><Link href="/about" className="hover:text-[#0E9B00] transition-colors">{t('footer.about')}</Link></li>
                  <li><Link href="/careers" className="hover:text-[#0E9B00] transition-colors">{t('footer.careers')}</Link></li>
                  <li><Link href="/contact" className="hover:text-[#0E9B00] transition-colors">{t('footer.contact')}</Link></li>
                  <li><Link href="/newsletter/subscribe" className="hover:text-[#0E9B00] transition-colors">{t('footer.newsletter')}</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-[#1D293D] dark:text-white mb-4">{t('footer.legal')}</h3>
                <ul className="space-y-3 text-sm">
                  <li><Link href="/privacy" className="hover:text-[#0E9B00] transition-colors">{t('footer.privacy')}</Link></li>
                  <li><Link href="/terms" className="hover:text-[#0E9B00] transition-colors">{t('footer.terms')}</Link></li>
                  <li><Link href="/cookies" className="hover:text-[#0E9B00] transition-colors">{t('footer.cookies')}</Link></li>
                  <li><Link href="/sitemap" className="hover:text-[#0E9B00] transition-colors">{t('footer.sitemap')}</Link></li>
                </ul>
              </div>
            </div>

            <div className="space-y-3 text-sm text-[#626A78] dark:text-slate-400">
              <div className="flex items-start gap-3">
                <FiMapPin size={16} className="mt-0.5 shrink-0" /> 
                <span>{t('footer.location')}</span>
              </div>
              <a href="mailto:info@realitysnap.com" className="flex items-center gap-3 hover:text-[#0E9B00]">
                <FiMail size={16} /> 
                <span>info@realitysnap.com</span>
              </a>
              <a href="tel:+919550100002" className="flex items-center gap-3 hover:text-[#0E9B00]">
                <FiPhone size={16} /> 
                <span>+91 9550100002</span>
              </a>
            </div>
            <div className="flex gap-4 mt-6 text-[#626A78] dark:text-slate-400">
              <a href="#" aria-label="Facebook" className="hover:text-[#0E9B00] transition-colors"><FaFacebook size={18} /></a>
              <a href="#" aria-label="Twitter" className="hover:text-[#0E9B00] transition-colors"><FaTwitter size={18} /></a>
              <a href="#" aria-label="Instagram" className="hover:text-[#0E9B00] transition-colors"><FaInstagram size={18} /></a>
              <a href="#" aria-label="LinkedIn" className="hover:text-[#0E9B00] transition-colors"><FaLinkedin size={18} /></a>
              <a href="#" aria-label="YouTube" className="hover:text-[#0E9B00] transition-colors"><FaYoutube size={18} /></a>
            </div>
          </div>

        </div>

        {/* Bottom Row */}
        <div className="border-t border-slate-200 dark:border-slate-800 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[#626A78] dark:text-slate-400">&copy; {new Date().getFullYear()} Reality Snap. {t('footer.rights')}</p>
          <p className="text-xs text-[#626A78] dark:text-slate-400">{t('footer.madeWith')}</p>
        </div>
      </div>
    </footer>
  );
}

