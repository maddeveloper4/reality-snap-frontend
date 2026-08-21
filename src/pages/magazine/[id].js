import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { magazineAPI } from '@/services/api';
import { FiArrowLeft, FiChevronLeft, FiChevronRight, FiZoomIn, FiZoomOut } from 'react-icons/fi';
import ImageWithFallback from '@/components/common/ImageWithFallback';

export default function MagazineViewerPage() {
  const router = useRouter();
  const { id } = router.query;
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  // Digital Viewer State (Simulated)
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = 15;

  useEffect(() => { 
    if (id) fetchArticle(); 
  }, [id]);

  const fetchArticle = async () => {
    try {
      // Workaround: Backend /content/:slug only accepts slugs, but getAll() doesn't return slugs.
      // So we fetch the list and find the article by ID locally.
      const { data } = await magazineAPI.getAll({ limit: 100 });
      const found = data?.data?.find(a => a._id === id || a.slug === id);
      setArticle(found || null);
    } catch (err) { 
      console.error(err); 
    } finally { 
      setLoading(false); 
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col items-center justify-center">
       <div className="animate-pulse w-[1000px] h-[600px] bg-white rounded-lg shadow-sm"></div>
    </div>
  );

  if (!article) return <div className="text-center py-20 text-[#626A78]">Article not found.</div>;

  const prevPage = () => setCurrentPage(p => Math.max(1, p - 2));
  const nextPage = () => setCurrentPage(p => Math.min(totalPages - 1, p + 2));

  return (
    <div className="bg-[#F4F6F9] min-h-[calc(100vh-80px)] pt-6 pb-20">
      <Head>
        <title>{article.title} · Reality Snap Magazine Viewer</title>
      </Head>

      <div className="max-w-[1400px] mx-auto px-4">
        
        {/* Top Header */}
        <div className="flex justify-between items-center mb-6">
           <button onClick={() => router.back()} className="flex items-center gap-2 text-sm font-bold text-[#1D293D] hover:text-[#0E9B00] transition-colors">
             <FiArrowLeft size={16} /> Back
           </button>
        </div>

        {/* Digital Magazine Viewer Container */}
        <div className="relative w-full max-w-[1200px] mx-auto bg-white rounded-sm shadow-xl p-8 md:p-12 mb-6">
          
          {/* Magazine Content Layout (Simulating PDF Spread) */}
          <div className="grid md:grid-cols-2 gap-10 md:gap-16 min-h-[600px]">
             
             {/* LEFT PAGE */}
             <div className="border-r border-slate-100 pr-10 flex flex-col">
                <h1 className="text-4xl font-serif font-bold text-[#1D293D] mb-8 leading-tight">
                  {article.title || "How to Stage Your Home for a Quick Sale"}
                </h1>
                
                {article.coverImage && (
                  <div className="w-full h-[250px] bg-slate-100 mb-6 relative">
                     <ImageWithFallback src={article.coverImage.url} alt="" className="w-full h-full object-cover" />
                  </div>
                )}
                
                <h3 className="text-2xl font-serif text-[#1D293D] mb-4">The race to buy through super</h3>
                <div className="text-sm text-[#4B566B] text-justify leading-relaxed columns-2 gap-6" dangerouslySetInnerHTML={{ __html: article.content || '<p>Placeholder content for the left side of the digital magazine spread.</p>'}}></div>
             </div>

             {/* RIGHT PAGE */}
             <div className="flex flex-col">
                <div className="text-right text-xs font-bold text-[#626A78] uppercase tracking-wider mb-8">
                  Wednesday, August 12, 2026
                </div>
                
                <div className="w-full h-[250px] bg-slate-100 mb-8 relative">
                   <ImageWithFallback src={null} alt="" className="w-full h-full object-cover" />
                </div>
                
                <div className="text-center mb-6">
                   <p className="text-xs font-bold text-[#0E9B00] uppercase tracking-widest mb-1">Presented By</p>
                   <p className="font-serif text-lg text-[#1D293D]">Jarro & "Y" Kay & Burton</p>
                </div>
                
                <div className="text-sm text-[#4B566B] text-justify leading-relaxed columns-2 gap-6">
                   <p>Staging your home effectively can drastically reduce the time it spends on the market while potentially increasing the final sale price. The goal is to make the home appealing to the highest number of potential buyers, thereby selling a property more swiftly and for more money.</p>
                   <br/>
                   <p>Start by decluttering and depersonalizing the space. Buyers need to be able to envision themselves living in the home. Next, focus on maximizing light and space. Open all curtains and blinds, and ensure all light fixtures have working, high-wattage bulbs. Finally, don't ignore the exterior—curb appeal is the first impression a buyer gets.</p>
                </div>
             </div>
          </div>

          {/* Navigation Arrows */}
          <button onClick={prevPage} className="absolute left-0 top-1/2 -translate-y-1/2 -ml-5 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-md flex items-center justify-center text-[#1D293D] hover:text-[#0E9B00] hover:border-[#0E9B00] transition-colors z-10 disabled:opacity-50" disabled={currentPage === 1}>
             <FiChevronLeft size={20} />
          </button>
          
          <button onClick={nextPage} className="absolute right-0 top-1/2 -translate-y-1/2 -mr-5 w-10 h-10 rounded-full bg-[#1D293D] shadow-md flex items-center justify-center text-white hover:bg-[#0E9B00] transition-colors z-10 disabled:opacity-50" disabled={currentPage >= totalPages - 1}>
             <FiChevronRight size={20} />
          </button>
          
        </div>

        {/* Viewer Controls (Bottom Bar) */}
        <div className="max-w-[1200px] mx-auto flex items-center justify-between text-[#626A78] text-sm">
           <span className="font-bold">Page {currentPage}-{Math.min(currentPage + 1, totalPages)} of {totalPages}</span>
           <div className="flex gap-2">
             <button className="w-8 h-8 rounded-full border border-slate-200 bg-white flex items-center justify-center hover:border-[#0E9B00] hover:text-[#0E9B00] transition-colors"><FiZoomOut size={16} /></button>
             <button className="w-8 h-8 rounded-full border border-slate-200 bg-[#ECFCE6] border-[#0E9B00]/30 text-[#0E9B00] flex items-center justify-center hover:bg-[#0E9B00] hover:text-white transition-colors"><FiZoomIn size={16} /></button>
           </div>
        </div>

      </div>
    </div>
  );
}
