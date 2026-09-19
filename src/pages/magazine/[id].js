import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { magazineAPI } from '@/services/api';                                                             

import { FiArrowLeft, FiChevronLeft, FiChevronRight, FiZoomIn, FiZoomOut, FiDownload, FiMaximize, FiMinimize } from 'react-icons/fi';
import ImageWithFallback from '@/components/common/ImageWithFallback';
import DOMPurify from 'isomorphic-dompurify';
import toast from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import LikeButton from '@/components/common/LikeButton';

const MagazineFlipBook = dynamic(() => import('@/components/common/MagazineFlipBook'), { ssr: false });

const Page = React.forwardRef((props, ref) => {
  return (
    <div className="page bg-white dark:bg-[#14223A] h-full shadow-[inset_0_0_20px_rgba(0,0,0,0.05)] border-l border-r border-slate-100 dark:border-white/5/50 overflow-hidden" ref={ref} data-density="soft">
      <div className="page-content px-6 md:px-12 py-6 md:py-12 h-full flex flex-col relative z-10 break-words overflow-y-auto scrollbar-hide">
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
  const [zoom, setZoom] = useState(1);

  // Digital Viewer State
  const [currentPage, setCurrentPage] = useState(0);
  const bookRef = useRef();

  // Full Screen State
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  const handleDownloadPDF = async () => {
    try {
      toast.loading('Generating PDF...', { id: 'pdf-toast' });
      const element = document.getElementById('pdf-content');
      
      // Temporarily show the element for html2canvas to capture it properly
      element.classList.remove('hidden');
      element.style.position = 'absolute';
      element.style.top = '0';
      element.style.left = '0';
      element.style.zIndex = '-1000';
      element.style.opacity = '0.01'; // Invisible but rendered in viewport
      
      const html2canvas = (await import('html2canvas-pro')).default;
      window.html2canvas = html2canvas; // Inject for jsPDF
      const { jsPDF } = await import('jspdf');
      
      const pdf = new jsPDF({ unit: 'pt', format: 'letter', orientation: 'portrait' });
      
      await pdf.html(element, {
        callback: function (doc) {
          doc.save(`${article?.slug || 'realto-magazine'}.pdf`);
          
          // Hide it again
          element.classList.add('hidden');
          element.style.position = '';
          element.style.top = '';
          element.style.left = '';
          element.style.zIndex = '';
          element.style.opacity = '';
          
          toast.success('PDF downloaded successfully!', { id: 'pdf-toast' });
        },
        margin: [40, 40, 40, 40],
        autoPaging: 'text',
        width: 612 - 80, // letter width in pt (612) minus margins
        windowWidth: element.scrollWidth
      });
      
      // The rest of the finally block is handled in the callback above, 
      // but in case of error:
    } catch (error) {
      console.error(error);
      toast.error('Failed to generate PDF', { id: 'pdf-toast' });
      const element = document.getElementById('pdf-content');
      if (element) {
        element.classList.add('hidden');
        element.style.position = '';
        element.style.top = '';
        element.style.left = '';
        element.style.zIndex = '';
        element.style.opacity = '';
      }
    }
  };

  // Chunk content to divide across pages
  const contentChunks = [];
  if (article) {
    let rawContent = DOMPurify.sanitize(article.content || '');
    
    // Split by paragraphs, preserving HTML
    // We split by <p>, <br>, or double newline.
    // A quick way is to split by double newline or <br> since the editor might produce those.
    const paragraphs = rawContent.split(/\n\n|<br\s*\/?>|<\/p>\s*<p>/).filter(p => p.trim().length > 0);
    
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
      if (text.startsWith('# ')) {
         text = text.replace(/^#\s*(.*)/, '<h1 class="text-xl md:text-3xl font-serif text-[#1D293D] dark:text-[#F5F7F6] dark:text-[#F5F7F6] mt-4 md:mt-6 mb-2 md:mb-4 leading-tight">$1</h1>');
      } else if (text.startsWith('## ')) {
         text = text.replace(/^##\s*(.*)/, '<h2 class="text-lg md:text-2xl font-serif text-[#1D293D] dark:text-[#F5F7F6] dark:text-[#F5F7F6] mt-3 md:mt-5 mb-2 md:mb-3 leading-tight">$1</h2>');
      } else if (text.startsWith('### ')) {
         text = text.replace(/^###\s*(.*)/, '<strong class="block text-[#0E9B00] dark:text-[#4ade80] mt-4 mb-1 text-lg">$1</strong>');
      } else {
         // Bold text
         text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
         // Ensure it wraps in a paragraph if it's not an html tag block
         if (!text.startsWith('<')) {
            text = '<p>' + text + '</p>';
         } else {
            text = text + '<br/>';
         }
      }
      
      const pWeight = getVisualWeight(text);
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
      // Page 0 has a header, so it needs a smaller limit
      let limit = (pageIndex === 0) ? (isMobile ? 250 : 700) : (isMobile ? 400 : 900); 
      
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
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col items-center justify-center px-4 dark:bg-[var(--rt-bg-page)]">
       <div className="animate-pulse w-full max-w-[1000px] h-[400px] md:h-[600px] bg-white dark:bg-[#14223A] rounded-lg shadow-sm"></div>
    </div>
  );

  if (!article) return <div className="text-center py-20 text-[#626A78] dark:text-[#B4BFBA]">Article not found.</div>;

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
    <div className="bg-[#F4F6F9] min-h-[calc(100vh-80px)] pt-6 pb-20 dark:bg-[var(--rt-bg-page)]">
      <Head>
        <title>{article.title} · Realto Magazine Viewer</title>
      </Head>

      <div ref={containerRef} className={`mx-auto px-4 relative transition-all ${isFullscreen ? 'w-screen h-screen max-w-none bg-[#F4F6F9] dark:bg-[#14223A] pt-6 overflow-y-auto' : 'max-w-[1400px]'}`}>
        
        {/* Top Header */}
        <div className="flex justify-between items-center mb-6 print:hidden">
           <button onClick={() => router.back()} className="flex items-center gap-2 text-sm font-bold text-[#1D293D] dark:text-[#F5F7F6] hover:text-[#0E9B00] transition-colors">
             <FiArrowLeft size={16} /> Back
           </button>
           <div className="flex gap-2 items-center">
             {/*
             <LikeButton 
               targetType="magazine" 
               targetId={article._id || article.id} 
               initialCount={article.likes || 0} 
               variant="heart"
             />
             */}
             <button 
               onClick={toggleFullscreen} 
               className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-white dark:bg-[#14223A] text-[#1D293D] dark:text-[#F5F7F6] dark:text-[#F5F7F6] border border-slate-200 dark:border-white/5 rounded-lg text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
               title={isFullscreen ? "Exit Full Screen" : "Full Screen"}
             >
               {isFullscreen ? <FiMinimize size={16} /> : <FiMaximize size={16} />} 
               <span className="hidden sm:inline">{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
             </button>
             
             {/* 
             <button 
               onClick={handleDownloadPDF} 
               className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-[#1D293D] text-white rounded-lg text-sm font-bold hover:bg-[#0E9B00] transition-colors"
               title="Download PDF"
             >
               <FiDownload size={16} /> <span className="hidden sm:inline">Download PDF</span>
             </button>
             */}
           </div>
        </div>

        {/* Digital Magazine Viewer Container (Hidden on Print) */}
        <div className="relative w-full max-w-[1200px] mx-auto mb-10 print:hidden py-12 -my-10">
          
          <div className="flex justify-center w-full px-2 sm:px-16 h-[500px] sm:h-[600px] md:h-[750px] drop-shadow-2xl items-center overflow-visible" style={{ transform: `scale(${zoom})`, transition: 'transform 0.3s ease' }}>
            <MagazineFlipBook 
              key={article._id || id}
              width={550} 
              height={700} 
              size="stretch"
              minWidth={250}
              maxWidth={1000}
              minHeight={350}
              maxHeight={1533}
              maxShadowOpacity={0.3}
              showCover={true}
              mobileScrollSupport={true}
              className="magazine-flipbook"
              flipBookRef={bookRef}
              onFlip={onFlip}
              usePortrait={true}
            >
               {/* MAGAZINE COVER */}
               <Page>
                  <div className="w-full h-full relative bg-slate-900 flex flex-col justify-between overflow-hidden p-6 md:p-8 rounded-r-xl shadow-[inset_-10px_0_20px_rgba(0,0,0,0.5)]">
                     <div className="absolute inset-0 z-0">
                       <ImageWithFallback src={article.coverImage?.url || article.coverImage || null} alt="Cover" className="w-full h-full object-cover opacity-70" />
                     </div>
                     <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 z-0"></div>
                     
                     <div className="relative z-10 text-center mt-4 md:mt-6">
                       <h1 className="text-3xl md:text-5xl font-serif font-bold text-white tracking-widest uppercase drop-shadow-md">REALITY SNAP</h1>
                       <div className="text-brand-400 text-[10px] md:text-sm font-bold tracking-[0.3em] mt-2 md:mt-3 drop-shadow">MAGAZINE</div>
                     </div>

                     <div className="relative z-10 mt-auto bg-black/30 backdrop-blur-md p-4 md:p-8 rounded-2xl border border-white/20 shadow-xl">
                       <div className="text-brand-400 text-[10px] md:text-xs font-bold tracking-widest uppercase mb-2 md:mb-3">
                         {article.category || 'Featured Article'}
                       </div>
                       <h2 className="text-xl md:text-4xl font-serif font-bold text-white leading-tight mb-2 md:mb-4 drop-shadow-md line-clamp-2">
                         {article.title || "How to Stage Your Home for a Quick Sale"}
                       </h2>
                       <p className="text-white/90 text-xs md:text-base line-clamp-2 md:line-clamp-3 leading-relaxed">
                         {article.summary || "Read this exclusive market insight."}
                       </p>
                       <div className="mt-4 md:mt-6 pt-4 md:pt-6 border-t border-white/20 flex items-center justify-between">
                         <span className="text-[10px] md:text-xs text-white/70 font-bold tracking-wider uppercase">
                           {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'New Edition'}
                         </span>
                         <span className="text-[10px] md:text-xs text-white/70 font-bold tracking-wider uppercase">
                           Vol. {Math.floor(Math.random() * 10) + 1}
                         </span>
                       </div>
                     </div>
                  </div>
               </Page>

               {/* PAGE 1: LEFT */}
               <Page>
                  {/* We omit the hardcoded title if the user provides their own h1 at the very beginning of the content */}
                  {!contentChunks[0]?.startsWith('<h1') && (
                    <div className="shrink-0 flex flex-col justify-end border-b-2 border-brand-500 mb-4 pb-2 md:mb-6 md:pb-4">
                      <h1 className="text-2xl md:text-4xl font-serif font-bold text-[#1D293D] dark:text-[#F5F7F6] leading-tight line-clamp-2">
                        {article.title || "How to Stage Your Home for a Quick Sale"}
                      </h1>
                    </div>
                  )}
                  
                  <div className="text-xs md:text-sm text-[#4B566B] dark:text-[#B4BFBA] text-justify leading-relaxed gap-6 flipbook-content" dangerouslySetInnerHTML={{ __html: contentChunks[0] }}></div>
               </Page>

               {/* PAGE 2: RIGHT */}
               <Page>
                  <div className="h-full flex flex-col">
                    <div className="shrink-0 flex flex-col justify-end mb-4 pb-2">
                      <div className="text-right text-[10px] md:text-xs font-bold text-[#626A78] dark:text-[#B4BFBA] uppercase tracking-wider">
                        {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'Recently Published'}
                      </div>
                    </div>
                    
                    <div className="text-xs md:text-sm text-[#4B566B] dark:text-[#B4BFBA] text-justify leading-relaxed gap-6 flipbook-content" dangerouslySetInnerHTML={{ __html: contentChunks[1] }}></div>
                    
                    <div className="text-center shrink-0 mt-auto pt-4 pb-2 md:pt-6 md:pb-4">
                       <p className="text-[10px] md:text-xs font-bold text-[#0E9B00] uppercase tracking-widest mb-1">Presented By</p>
                       <p className="font-serif text-sm md:text-lg text-[#1D293D] dark:text-[#F5F7F6]">Jarro & "Y" Kay & Burton</p>
                    </div>
                  </div>
               </Page>

               {/* DYNAMIC ADDITIONAL PAGES */}
               {contentChunks.slice(2).map((chunk, idx) => (
                 <Page key={`extra-page-${idx}`}>
                    <div className="h-full flex flex-col pt-12 pb-12">
                       <div className="text-xs md:text-sm text-[#4B566B] dark:text-[#B4BFBA] text-justify leading-relaxed gap-6 flipbook-content" dangerouslySetInnerHTML={{ __html: chunk }}></div>
                    </div>
                 </Page>
               ))}

               {/* PAGE 3 */}
               <Page>
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <h2 className="text-3xl font-serif text-[#1D293D] dark:text-[#F5F7F6] mb-4">The End</h2>
                    <p className="text-slate-500 dark:text-[#B4BFBA] max-w-sm">Flip back to see the incredible 3D effect again, or download the PDF to save this magazine for offline reading.</p>
                  </div>
               </Page>

               {/* PAGE 4 */}
               <Page>
                  <div className="h-full flex items-center justify-center p-2 sm:p-4 md:p-8">
                     {nextArticle ? (
                       <div className="w-full h-full bg-slate-50 dark:bg-[#14223A]/50 rounded-xl border border-slate-200 dark:border-white/5 overflow-hidden flex flex-col hover:shadow-lg transition-shadow">
                          <div className="h-32 sm:h-40 md:h-48 bg-slate-200 dark:bg-slate-700 shrink-0">
                             <ImageWithFallback src={nextArticle.coverImage || nextArticle.page1Image || null} alt={nextArticle.title} className="w-full h-full object-cover" />
                          </div>
                          <div className="p-4 md:p-6 flex flex-col flex-1">
                             <span className="text-[10px] md:text-xs font-bold text-[#0E9B00] mb-1 md:mb-2 uppercase tracking-wider">Next Article</span>
                             <h3 className="text-base sm:text-lg md:text-xl font-serif font-bold text-slate-900 dark:text-[#F5F7F6] mb-2 line-clamp-2 md:line-clamp-none">{nextArticle.title}</h3>
                             <p className="text-[10px] sm:text-xs md:text-sm text-slate-500 dark:text-[#B4BFBA] mb-2 md:mb-6 line-clamp-2 md:line-clamp-3">{nextArticle.excerpt || 'Read our next featured property story.'}</p>
                             <Link href={`/magazine/${nextArticle.slug || nextArticle._id}`} className="mt-auto block w-full py-2 md:py-3 bg-[#1D293D] text-white text-center rounded-lg text-sm md:text-base font-bold hover:bg-black transition-colors">
                               Read Now
                             </Link>
                          </div>
                       </div>
                     ) : (
                       <div className="w-full h-full md:w-[80%] md:h-[80%] bg-slate-50 dark:bg-[#14223A]/50 rounded-xl border-2 border-dashed border-slate-200 dark:border-white/5 flex flex-col items-center justify-center text-center p-4 md:p-6">
                         <span className="text-slate-400 font-serif text-lg md:text-2xl mb-2">Stay tuned...</span>
                         <span className="text-slate-400 text-xs md:text-sm">More incredible property stories are coming soon.</span>
                       </div>
                     )}
                  </div>
               </Page>
            </MagazineFlipBook>
          </div>

          {/* Navigation Arrows */}
          <button onClick={prevPage} className="absolute left-1/3 md:left-4 bottom-2 md:bottom-auto md:top-1/2 md:-translate-y-1/2 w-10 h-10 rounded-full bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 shadow-md flex items-center justify-center text-[#1D293D] dark:text-[#F5F7F6] hover:text-[#0E9B00] hover:border-[#0E9B00] transition-colors z-[100] print:hidden -translate-x-1/2 md:translate-x-0">
             <FiChevronLeft size={20} />
          </button>
          
          <button onClick={nextPage} className="absolute right-1/3 md:right-4 bottom-2 md:bottom-auto md:top-1/2 md:-translate-y-1/2 w-10 h-10 rounded-full bg-[#1D293D] shadow-md flex items-center justify-center text-white hover:bg-[#0E9B00] transition-colors z-[100] print:hidden translate-x-1/2 md:translate-x-0">
             <FiChevronRight size={20} />
          </button>
          
        </div>

        {/* Viewer Controls (Bottom Bar) */}
        <div className="max-w-[1200px] mx-auto flex items-center justify-between text-[#626A78] dark:text-[#B4BFBA] text-sm print:hidden">
           <span className="font-bold">Page {currentPage + 1}-{Math.min(currentPage + 2, totalPages)} of {totalPages}</span>
           <div className="flex gap-2">
             <button 
               onClick={() => setZoom(z => Math.max(0.5, z - 0.2))}
               className="w-8 h-8 rounded-full border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] flex items-center justify-center hover:border-[#0E9B00] hover:text-[#0E9B00] transition-colors"
             >
               <FiZoomOut size={16} />
             </button>
             <button 
               onClick={() => setZoom(z => Math.min(3, z + 0.2))}
               className="w-8 h-8 rounded-full border border-slate-200 dark:border-white/5 bg-[#ECFCE6] border-[#0E9B00]/30 text-[#0E9B00] flex items-center justify-center hover:bg-[#0E9B00] hover:text-white transition-colors"
             >
               <FiZoomIn size={16} />
             </button>
           </div>
        </div>

        {/* Print-Only Document Layout (Used for PDF Generation) */}
        <div id="pdf-content" className="hidden w-full max-w-4xl mx-auto py-8 bg-white dark:bg-[#14223A] text-black p-10">
           <h1 className="text-4xl font-serif font-bold text-black mb-4">
             {article.title || "How to Stage Your Home for a Quick Sale"}
           </h1>
           <div className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-6 border-b border-gray-200 pb-4">
             Realto Magazine · {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
           </div>
           
           {article.coverImage && (
             <div className="w-full h-auto mb-8">
               <img src={article.coverImage?.url || article.coverImage} alt="Cover" className="w-full h-auto rounded-lg" crossOrigin="anonymous" />
             </div>
           )}
           
           <div className="text-base text-black leading-relaxed flipbook-content flex flex-col gap-4">
             <ReactMarkdown 
               remarkPlugins={[remarkGfm]} 
               rehypePlugins={[rehypeRaw]}
               components={{
                 img: ({node, onError, onerror, ...props}) => <img {...props} crossOrigin="anonymous" style={{maxWidth: '100%', height: 'auto', display: 'block', margin: '20px 0'}} />,
                 p: ({node, ...props}) => <p {...props} className="mb-4" />
               }}
             >
               {article?.content || ''}
             </ReactMarkdown>
           </div>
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
