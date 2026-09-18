
import Link from 'next/link';
import { FaCheckCircle } from 'react-icons/fa';
import ImageWithFallback from '@/components/common/ImageWithFallback';

export default function PopularBuildersSection({ builders: apiBuilders = [] }) {
  // Ensure apiBuilders is an array
  const safeBuilders = Array.isArray(apiBuilders) ? apiBuilders : [];
  
  // Use real data from API, fallback to some defaults if missing fields
  const builders = safeBuilders.map(b => {
    // If the backend returns a 'media' array instead of direct fields
    const logoMedia = b.media?.find(m => m.type === 'logo' || m.role === 'logo') || b.media?.[0];
    const bgMedia = b.media?.find(m => m.type === 'cover' || m.role === 'cover') || b.media?.[1];

    return {
      id: b._id || b.id,
      name: b.name,
      location: b.address?.city || b.city || 'Location unavailable',
      projects: b.projectsCount || b.totalProjects || 0,
      ongoing: b.ongoingProjects || 0,
      price: b.startingPrice ? `₹${b.startingPrice}` : 'Price on request',
      logo: b.logo || logoMedia?.url || logoMedia?.path || `https://ui-avatars.com/api/?name=${encodeURIComponent(b.name || 'B')}&background=0D8ABC&color=fff`,
      bg: b.coverImage || b.banner || bgMedia?.url || bgMedia?.path || `https://via.placeholder.com/400x200?text=${encodeURIComponent(b.name || 'Builder')}+Cover`,
      rating: b.rating || '4.8'
    };
  });

  return (
    <div className="py-12 max-w-[1440px] mx-auto px-4 lg:px-20 font-sans">
      <div className="mb-8">
        <h2 className="text-[36px] font-[800] leading-[40px] text-[#0B2047] dark:text-[#0D1931] dark:text-[#B8CDF4] tracking-tight">Popular Builders</h2>
      </div>
      
      <div className="flex flex-wrap justify-center xl:justify-between gap-6">
        {builders.map((b, i) => (
          <Link key={i} href={`/builders/${b.id}`} className="block border border-slate-200 dark:border-white/5 rounded-[20px] overflow-hidden bg-white dark:bg-[#112240] hover:shadow-lg transition-all p-[20px] w-full md:w-[402px] min-h-[496px] flex flex-col">
            <div className="h-[250px] relative bg-slate-100 dark:bg-[#112240] rounded-[12px] overflow-hidden shrink-0">
              <ImageWithFallback src={b.bg} className="w-full h-full object-cover" alt="Builder Project" />
              <div className="absolute bottom-4 left-4 w-14 h-14 bg-white dark:bg-[#0D1931] rounded-[10px] shadow-sm border border-slate-100 dark:border-white/5 overflow-hidden p-2 flex items-center justify-center">
                <ImageWithFallback src={b.logo} className="max-w-full max-h-full object-contain" alt="Logo" />
              </div>
            </div>
            
            <div className="pt-5 pb-2 flex-grow flex flex-col">
              <h3 className="text-[20px] font-[600] leading-[30px] text-[#000000] dark:text-[#F5F7F6]">
                {b.name}
              </h3>
              
              <div className="flex items-center gap-2 mt-2 text-[16px] font-[500] text-[#222222] dark:text-[#0D1931] dark:text-[#B8CDF4]">
                <svg width="16" height="20" viewBox="0 0 16 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M16 8C16 12.418 8 20 8 20C8 20 0 12.418 0 8C0 5.87827 0.842855 3.84344 2.34315 2.34315C3.84344 0.842855 5.87827 0 8 0C10.1217 0 12.1566 0.842855 13.6569 2.34315C15.1571 3.84344 16 5.87827 16 8Z" fill="#0E9B00"/>
                  <circle cx="8" cy="8" r="3.5" fill="white" />
                </svg>
                <span>{b.location}</span>
              </div>
              
              <div className="flex items-center gap-4 mt-5">
                <div className="flex items-center gap-2 bg-[#F0FDF4] dark:bg-[#0D1931] border border-transparent dark:border-white/10 px-3 py-1.5 rounded-full">
                  <FaCheckCircle className="text-[#222222] dark:text-[#0D1931] dark:text-[#B8CDF4]" size={16} />
                  <span className="text-[14px] font-[500] leading-[21px] text-[#222222] dark:text-[#0D1931] dark:text-[#B8CDF4]">Projects: {b.projects}</span>
                </div>
                <div className="flex items-center gap-2 bg-[#F0FDF4] dark:bg-[#0D1931] border border-transparent dark:border-white/10 px-3 py-1.5 rounded-full">
                  <FaCheckCircle className="text-[#222222] dark:text-[#0D1931] dark:text-[#B8CDF4]" size={16} />
                  <span className="text-[14px] font-[500] leading-[21px] text-[#222222] dark:text-[#0D1931] dark:text-[#B8CDF4]">Ongoing: {b.ongoing}</span>
                </div>
              </div>
              
              <div className="mt-auto pt-6">
                <span className="inline-block bg-[#F0FDF4] dark:bg-[#0D1931] border border-transparent dark:border-[#0E9B00]/30 text-[#00A651] dark:text-[#4ade80] px-4 py-2 rounded-[10px] text-[14px] font-[600]">
                  RERA Registered
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
