'use client';
import Link from 'next/link';
import { FiMail, FiPhone, FiMapPin } from 'react-icons/fi';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin, FaYoutube } from 'react-icons/fa';
import Logo from '@/components/layout/Logo';

export default function Footer() {
  return (
    <footer className="bg-[#F4F6F9] border-t border-slate-200 text-[#4B566B]">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Column 1: Brand & Description */}
          <div className="lg:col-span-5">
            <Link href="/" className="inline-flex mb-6" aria-label="Reality Snap home">
              <Logo size={32} textClassName="text-[#1D293D]" accentClassName="text-[#0E9B00]" />
            </Link>
            <p className="text-sm text-[#626A78] mb-6 max-w-sm leading-relaxed">
              Hyderabad&apos;s comprehensive real estate marketplace.
            </p>
            <p className="text-sm text-[#626A78] max-w-sm leading-relaxed">
              Find your dream property, connect with agents, explore new projects, and make informed investment decisions with AI-powered insights.
            </p>
          </div>

          {/* Column 2: Properties */}
          <div className="lg:col-span-2">
            <h3 className="font-semibold text-[#1D293D] mb-6">Properties</h3>
            <ul className="space-y-4 text-sm">
              <li><Link href="/properties?listingType=sale" className="hover:text-[#0E9B00] transition-colors">Buy Property</Link></li>
              <li><Link href="/properties?listingType=rent" className="hover:text-[#0E9B00] transition-colors">Rent Property</Link></li>
              <li><Link href="/properties?propertyType=commercial" className="hover:text-[#0E9B00] transition-colors">Commercial</Link></li>
              <li><Link href="/properties?propertyType=land" className="hover:text-[#0E9B00] transition-colors">Land & Plots</Link></li>
              <li><Link href="/projects" className="hover:text-[#0E9B00] transition-colors">New Projects</Link></li>
              <li><Link href="/auction" className="hover:text-[#0E9B00] transition-colors">Auction Properties</Link></li>
            </ul>
          </div>

          {/* Column 3: Company */}
          <div className="lg:col-span-2">
            <h3 className="font-semibold text-[#1D293D] mb-6">Company</h3>
            <ul className="space-y-4 text-sm">
              <li><Link href="/about" className="hover:text-[#0E9B00] transition-colors">About Us</Link></li>
              <li><Link href="/privacy" className="hover:text-[#0E9B00] transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-[#0E9B00] transition-colors">Terms & Conditions</Link></li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="lg:col-span-3">
            <h3 className="font-semibold text-[#1D293D] mb-6">Contact</h3>
            <div className="space-y-4 text-sm text-[#626A78]">
              <div className="flex items-start gap-3">
                <FiMapPin size={16} className="mt-0.5" /> 
                <span>Hyderabad, Telangana, India</span>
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
            <div className="flex gap-4 mt-6 text-[#626A78]">
              <a href="#" aria-label="Facebook" className="hover:text-[#0E9B00] transition-colors"><FaFacebook size={18} /></a>
              <a href="#" aria-label="Twitter" className="hover:text-[#0E9B00] transition-colors"><FaTwitter size={18} /></a>
              <a href="#" aria-label="Instagram" className="hover:text-[#0E9B00] transition-colors"><FaInstagram size={18} /></a>
              <a href="#" aria-label="LinkedIn" className="hover:text-[#0E9B00] transition-colors"><FaLinkedin size={18} /></a>
              <a href="#" aria-label="YouTube" className="hover:text-[#0E9B00] transition-colors"><FaYoutube size={18} /></a>
            </div>
          </div>

        </div>

        {/* Bottom Row */}
        <div className="border-t border-slate-200 mt-12 pt-6">
          <p className="text-sm text-[#626A78]">&copy; 2026 Reality Snap. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
