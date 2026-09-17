import Link from 'next/link';
import { FiArrowUpRight } from 'react-icons/fi';

export default function FinalCTASection() {
  return (
    <div className="relative min-h-[calc(100vh-64px)] flex flex-col items-center justify-center px-4 xl:px-0 overflow-hidden bg-cover bg-center" style={{ backgroundImage: "url('https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/final-cta-bg.jpg')" }}>
      {/* Dark green overlay to match Figma */}
      <div className="absolute inset-0 bg-[#002C1B]/50"></div>

      <div className="max-w-3xl mx-auto text-center relative z-10">
        <h2 className="text-[32px] md:text-[40px] font-bold text-white mb-4 leading-tight">
          Ready to Find Your Perfect Property?
        </h2>
        <p className="text-[17px] text-white/90 mb-10">
          Join thousands of buyers and sellers on Hyderabad's smartest real estate platform.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/auth/register" className="px-8 py-[14px] bg-[#0E9B00] hover:bg-brand-500 text-white font-semibold rounded-xl border-2 border-white transition-colors">
            Get Started Free
          </Link>
          <Link href="/properties" className="px-8 py-[14px] bg-white dark:bg-[#112240] hover:bg-slate-50 dark:bg-[#112240]/50 text-brand-700 font-semibold rounded-xl transition-colors flex items-center gap-2">
            Browse Properties <FiArrowUpRight className="w-5 h-5 text-brand-500" />
          </Link>
        </div>
      </div>
    </div>
  );
}
