import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { magazineAPI } from '@/services/api';
import { FiArrowLeft, FiChevronLeft, FiChevronRight, FiZoomIn, FiZoomOut, FiDownload } from 'react-icons/fi';
import ImageWithFallback from '@/components/common/ImageWithFallback';

const MagazineFlipBook = dynamic(() => import('@/components/common/MagazineFlipBook'), { ssr: false });

const Page = React.forwardRef((props, ref) => {
  return (
    <div className="page bg-white h-full shadow-[inset_0_0_20px_rgba(0,0,0,0.05)] border-l border-r border-slate-100/50 overflow-hidden" ref={ref} data-density="soft">
      <div className="page-content px-8 py-10 h-full flex flex-col relative z-10">
        {props.children}
      </div>
    </div>
  );
});
Page.displayName = 'Page';

export default function MagazineViewerPage() {
  const router = useRouter();
  const { id } = router.query;
  const [article, setArticle] = useState(null);
  const [nextArticle, setNextArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  // Digital Viewer State
  const [currentPage, setCurrentPage] = useState(0);
  const bookRef = useRef();

  // Chunk content to divide across pages
  const contentChunks = [];
  if (article) {
    let rawContent = article.content || '';
    
    // Remove numbering from headings (e.g. "### 1. Title" -> "### Title")
    rawContent = rawContent.replace(/###\s*\d+\.\s*/g, '### ');
    
    // Split by paragraphs, preserving HTML
    // We split by <p>, <br>, or newline.
    // A quick way is to split by newline or <br> since the editor might produce those.
    const paragraphs = rawContent.split(/\n|<br\s*\/?>|<\/p>\s*<p>/).filter(p => p.trim().length > 0);
    
    let currentChunk = '';
    let currentWeight = 0;
    let pageIndex = 0;
    
    // Helper to calculate visual space taken by a string
    const getVisualWeight = (htmlString) => {
       let weight = 0;
       const imgCount = (htmlString.match(/<img[^>]*>/gi) || []).length;
       weight += imgCount * 500; // An image takes roughly the space of 500 characters
       const rawText = htmlString.replace(/<[^>]*>?/gm, '');
       weight += rawText.length;
       return weight;
    };
    
    paragraphs.forEach(p => {
      let text = p.trim();
      if (!text) return;
      
      // Format basic markdown if present
      if (text.startsWith('### ')) {
         text = text.replace(/^###\s*(.*)/, '<strong class="block text-brand-700 mt-4 mb-1 text-base">$1</strong>');
      } else {
         // Ensure it wraps in a paragraph if it's not an html tag block
         if (!text.startsWith('<')) {
            text = '<p>' + text + '</p>';
         } else {
            text = text + '<br/>';
         }
      }
      
      const pWeight = getVisualWeight(text);
      let limit = (pageIndex < 2) ? 350 : 1200; 
      
      if (currentWeight + pWeight > limit && currentChunk.length > 0) {
        contentChunks.push(currentChunk);
        currentChunk = '';
        currentWeight = 0;
        pageIndex++;
      }
      currentChunk += text;
      currentWeight += pWeight;
    });
    if (currentChunk) contentChunks.push(currentChunk);
  }
  
  if (contentChunks.length === 0) contentChunks.push('No content available.');
  if (contentChunks.length === 1) contentChunks.push(' '); // Ensure at least 2 chunks

  const totalPages = 2 + Math.max(0, contentChunks.length - 2) + 2;

  useEffect(() => { 
    if (id) fetchArticle(); 
  }, [id]);

  const fetchArticle = async () => {
    try {
      // Workaround: Backend /content/:slug only accepts slugs, but getAll() doesn't return slugs.
      // So we fetch the list and find the article by ID locally.
      const { data } = await magazineAPI.getAll({ limit: 100 });
      const articles = data?.data || [];
      const foundIndex = articles.findIndex(a => a._id === id || a.slug === id);
      if (foundIndex !== -1) {
        setArticle(articles[foundIndex]);
        if (foundIndex + 1 < articles.length) {
          setNextArticle(articles[foundIndex + 1]);
        } else {
          setNextArticle(null);
        }
      } else {
        setArticle(null);
      }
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

  const prevPage = () => {
    bookRef.current?.pageFlip().flipPrev();
  };
  const nextPage = () => {
    bookRef.current?.pageFlip().flipNext();
  };

  const onFlip = (e) => {
    setCurrentPage(e.data);
  };

  return (
    <div className="bg-[#F4F6F9] min-h-[calc(100vh-80px)] pt-6 pb-20 overflow-x-hidden">
      <Head>
        <title>{article.title} · Reality Snap Magazine Viewer</title>
      </Head>

      <div className="max-w-[1400px] mx-auto px-4 relative">
        
        {/* Top Header */}
        <div className="flex justify-between items-center mb-6 print:hidden">
           <button onClick={() => router.back()} className="flex items-center gap-2 text-sm font-bold text-[#1D293D] hover:text-[#0E9B00] transition-colors">
             <FiArrowLeft size={16} /> Back
           </button>
           
           <button 
             onClick={() => window.print()} 
             className="flex items-center gap-2 px-4 py-2 bg-[#1D293D] text-white rounded-lg text-sm font-bold hover:bg-[#0E9B00] transition-colors"
           >
             <FiDownload size={16} /> Download PDF
           </button>
        </div>

        {/* Digital Magazine Viewer Container (Hidden on Print) */}
        <div className="relative w-full max-w-[1200px] mx-auto mb-10 print:hidden overflow-hidden py-10 -my-10">
          
          <div className="flex justify-center w-full h-[750px] drop-shadow-2xl">
            <MagazineFlipBook 
              width={550} 
              height={700} 
              size="stretch"
              minWidth={315}
              maxWidth={1000}
              minHeight={400}
              maxHeight={1533}
              maxShadowOpacity={0.3}
              showCover={false}
              mobileScrollSupport={true}
              className="magazine-flipbook"
              flipBookRef={bookRef}
              onFlip={onFlip}
              usePortrait={true}
            >
               {/* PAGE 1: LEFT */}
               <Page>
                  <div className="h-[100px] shrink-0 mb-6 flex flex-col justify-end pb-2">
                    <h1 className="text-4xl font-serif font-bold text-[#1D293D] leading-tight line-clamp-2">
                      {article.title || "How to Stage Your Home for a Quick Sale"}
                    </h1>
                  </div>
                  
                  <div className="w-full h-[220px] shrink-0 bg-slate-100 mb-6 relative">
                     <ImageWithFallback src={article.coverImage?.url || null} alt="" className="w-full h-full object-cover" />
                  </div>
                  
                  <h3 className="text-2xl shrink-0 font-serif text-[#1D293D] mb-2">The race to buy through super</h3>
                  <div className="text-sm text-[#4B566B] text-justify leading-relaxed gap-6" dangerouslySetInnerHTML={{ __html: contentChunks[0] }}></div>
               </Page>

               {/* PAGE 2: RIGHT */}
               <Page>
                  <div className="h-[100px] shrink-0 mb-6 flex flex-col justify-end pb-2">
                    <div className="text-right text-xs font-bold text-[#626A78] uppercase tracking-wider">
                      Wednesday, August 12, 2026
                    </div>
                  </div>
                  
                  <div className="w-full h-[220px] shrink-0 bg-slate-100 mb-8 relative">
                     <ImageWithFallback src={article.page2Image || null} alt="" className="w-full h-full object-cover" />
                  </div>
                  
                  <div className="text-center shrink-0 mb-6">
                     <p className="text-xs font-bold text-[#0E9B00] uppercase tracking-widest mb-1">Presented By</p>
                     <p className="font-serif text-lg text-[#1D293D]">Jarro & "Y" Kay & Burton</p>
                  </div>
                  
                  <div className="text-sm text-[#4B566B] text-justify leading-relaxed gap-6" dangerouslySetInnerHTML={{ __html: contentChunks[1] }}></div>
               </Page>

               {/* DYNAMIC ADDITIONAL PAGES */}
               {contentChunks.slice(2).map((chunk, idx) => (
                 <Page key={`extra-page-${idx}`}>
                    <div className="h-full flex flex-col pt-12 pb-12">
                       <div className="text-sm text-[#4B566B] text-justify leading-relaxed gap-6" dangerouslySetInnerHTML={{ __html: chunk }}></div>
                    </div>
                 </Page>
               ))}

               {/* PAGE 3 */}
               <Page>
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <h2 className="text-3xl font-serif text-[#1D293D] mb-4">The End</h2>
                    <p className="text-slate-500 max-w-sm">Flip back to see the incredible 3D effect again, or download the PDF to save this magazine for offline reading.</p>
                  </div>
               </Page>

               {/* PAGE 4 */}
               <Page>
                  <div className="h-full flex items-center justify-center p-8">
                     {nextArticle ? (
                       <div className="w-full h-full bg-slate-50 rounded-xl border border-slate-200 overflow-hidden flex flex-col hover:shadow-lg transition-shadow">
                          <div className="h-48 bg-slate-200 shrink-0">
                             <ImageWithFallback src={nextArticle.coverImage || nextArticle.page1Image || null} alt={nextArticle.title} className="w-full h-full object-cover" />
                          </div>
                          <div className="p-6 flex flex-col flex-1">
                             <span className="text-xs font-bold text-[#0E9B00] mb-2 uppercase tracking-wider">Next Article</span>
                             <h3 className="text-xl font-serif font-bold text-slate-900 mb-2">{nextArticle.title}</h3>
                             <p className="text-sm text-slate-500 mb-6 line-clamp-3">{nextArticle.excerpt || 'Read our next featured property story.'}</p>
                             <Link href={`/magazine/${nextArticle.slug || nextArticle._id}`} className="mt-auto block w-full py-3 bg-[#1D293D] text-white text-center rounded-lg font-bold hover:bg-black transition-colors">
                               Read Now
                             </Link>
                          </div>
                       </div>
                     ) : (
                       <div className="w-[80%] h-[80%] bg-slate-50 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center p-6">
                         <span className="text-slate-400 font-serif text-2xl mb-2">Stay tuned...</span>
                         <span className="text-slate-400 text-sm">More incredible property stories are coming soon.</span>
                       </div>
                     )}
                  </div>
               </Page>
            </MagazineFlipBook>
          </div>

          {/* Navigation Arrows */}
          <button onClick={prevPage} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-md flex items-center justify-center text-[#1D293D] hover:text-[#0E9B00] hover:border-[#0E9B00] transition-colors z-[100] print:hidden">
             <FiChevronLeft size={20} />
          </button>
          
          <button onClick={nextPage} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#1D293D] shadow-md flex items-center justify-center text-white hover:bg-[#0E9B00] transition-colors z-[100] print:hidden">
             <FiChevronRight size={20} />
          </button>
          
        </div>

        {/* Viewer Controls (Bottom Bar) */}
        <div className="max-w-[1200px] mx-auto flex items-center justify-between text-[#626A78] text-sm print:hidden">
           <span className="font-bold">Page {currentPage + 1}-{Math.min(currentPage + 2, totalPages)} of {totalPages}</span>
           <div className="flex gap-2">
             <button className="w-8 h-8 rounded-full border border-slate-200 bg-white flex items-center justify-center hover:border-[#0E9B00] hover:text-[#0E9B00] transition-colors"><FiZoomOut size={16} /></button>
             <button className="w-8 h-8 rounded-full border border-slate-200 bg-[#ECFCE6] border-[#0E9B00]/30 text-[#0E9B00] flex items-center justify-center hover:bg-[#0E9B00] hover:text-white transition-colors"><FiZoomIn size={16} /></button>
           </div>
        </div>

        {/* Print-Only Document Layout */}
        <div className="hidden print:block w-full max-w-4xl mx-auto py-8">
           <h1 className="text-4xl font-serif font-bold text-black mb-4">
             {article.title || "How to Stage Your Home for a Quick Sale"}
           </h1>
           <div className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-6">
             Reality Snap Magazine · {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
           </div>
           
           {article.coverImage?.url && (
             <div className="w-full h-auto mb-8">
               <img src={article.coverImage.url} alt="Cover" className="w-full h-auto rounded-lg" />
             </div>
           )}
           
           <div className="text-base text-black leading-relaxed" dangerouslySetInnerHTML={{ __html: article.content || '' }}></div>
        </div>

      </div>

      <style jsx global>{`
        .magazine-flipbook {
          /* Add some natural page curvature shadows */
        }
        .page {
          background-image: linear-gradient(to right, rgba(0,0,0,0.02) 0%, rgba(0,0,0,0) 10%, rgba(0,0,0,0) 90%, rgba(0,0,0,0.02) 100%);
        }
        .stf__wrapper {
          border-radius: 4px;
        }
        @media print {
          body {
            background-color: white !important;
          }
        }
      `}</style>
    </div>
  );
}
