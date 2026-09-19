import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TipTapImage from '@tiptap/extension-image';
import TextAlign from '@tiptap/extension-text-align';
import TipTapLink from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import { Node, mergeAttributes } from '@tiptap/core';
import { useEffect, useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize, ArrowLeft, Plus, Trash2 } from 'lucide-react';

// ── Convert legacy markdown content to HTML for the editor ────────────────────
function mdToHtml(input) {
  if (!input) return '';
  if (!/(^|\n)#{1,3}\s/.test(input) && /<[a-z]/i.test(input)) return input;

  let processed = input
    .replace(/(^|\s)#{3}\s+(.*?)(?=(\s#{1,3}\s|$))/g, '\n### $2\n')
    .replace(/(^|\s)#{2}\s+(.*?)(?=(\s#{1,3}\s|$))/g, '\n## $2\n')
    .replace(/(^|\s)#{1}\s+(.*?)(?=(\s#{1,3}\s|$))/g, '\n# $2\n');

  const lines = processed.split('\n');
  const out = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { out.push(''); continue; }
    if (line.startsWith('### ')) { out.push(`<h3>${line.slice(4)}</h3>`); continue; }
    if (line.startsWith('## '))  { out.push(`<h2>${line.slice(3)}</h2>`); continue; }
    if (line.startsWith('# '))   { out.push(`<h1>${line.slice(2)}</h1>`); continue; }
    if (/^<[a-zA-Z]/.test(line)) { out.push(line); continue; }
    const formatted = line
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>');
    out.push(`<p>${formatted}</p>`);
  }
  return out.join('\n');
}

// ── Image extension with alignment ───────────────────────────────────────────
const styleMap = {
  left:   'float:left;margin:0 1.5rem 1rem 0;max-width:48%;border-radius:8px;',
  right:  'float:right;margin:0 0 1rem 1.5rem;max-width:48%;border-radius:8px;',
  center: 'display:block;margin:2rem auto;max-width:100%;border-radius:8px;',
};

const AlignableImage = TipTapImage.extend({
  addAttributes() {
    return {
      ...this.parent(),
      align: {
        default: 'center',
        parseHTML: (el) => el.getAttribute('data-align') || 'center',
        renderHTML: (attrs) => ({
          'data-align': attrs.align,
          style: styleMap[attrs.align] || styleMap.center,
        }),
      },
    };
  },
});

// ── Toolbar atoms ─────────────────────────────────────────────────────────────
function Btn({ onClick, active, title, children, disabled }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => { e.preventDefault(); onClick(); }}
      disabled={disabled}
      title={title}
      className={
        'px-2.5 py-1.5 rounded-md text-sm font-medium transition-all select-none ' +
        (active
          ? 'bg-brand-600 text-white shadow-sm'
          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700') +
        (disabled ? ' opacity-30 cursor-not-allowed' : '')
      }
    >
      {children}
    </button>
  );
}
const Sep = () => <div className="w-[1px] h-5 bg-slate-300 dark:bg-slate-600 mx-1" />;

// ── PAGE CSS ───────────────────────────────────────────────────────────
const PAGE_CSS = `
  .rte-canvas {
    background: #dde1e7;
    overflow-y: scroll;
    height: 100%;
    scroll-behavior: smooth;
  }
  .rte-canvas::-webkit-scrollbar { width: 14px; background: #cbd5e1; }
  .rte-canvas::-webkit-scrollbar-thumb { background-color: #64748b; border-radius: 7px; border: 3px solid #cbd5e1; }
  .dark .rte-canvas { background: #0d1829; scrollbar-color: #475569 #1e293b; }
  .dark .rte-canvas::-webkit-scrollbar { background: #1e293b; }
  .dark .rte-canvas::-webkit-scrollbar-thumb { background-color: #475569; border-color: #1e293b; }

  .rte-page {
    width: 794px;
    margin: 40px auto;
    padding: 80px 90px;
    position: relative;
    background-color: #fff;
    box-shadow: 0 0 15px rgba(0,0,0,0.05);
    min-height: 1123px;
    max-height: 1123px;
    overflow-y: hidden;
  }
  .dark .rte-page {
    background-color: #1e2d45;
    box-shadow: 0 0 20px rgba(0,0,0,0.4);
  }

  .ProseMirror { min-height: 200px; outline: none; }
  .ProseMirror p.is-editor-empty:first-child::before {
    content: attr(data-placeholder);
    float: left;
    color: #94a3b8;
    pointer-events: none;
    height: 0;
  }
  .rte-page .ProseMirror h1 { font-size:2.2rem;font-weight:700;margin:1.5rem 0 0.75rem;font-family:Georgia,serif;line-height:1.2;color:#111827; }
  .rte-page .ProseMirror h2 { font-size:1.6rem;font-weight:600;margin:1.25rem 0 0.6rem;font-family:Georgia,serif;line-height:1.3;color:#1e293b; }
  .rte-page .ProseMirror h3 { font-size:1.25rem;font-weight:600;margin:1rem 0 0.5rem;font-family:Georgia,serif;line-height:1.4;color:#334155; }
  .rte-page .ProseMirror p  { margin:0.8rem 0;line-height:1.85;color:#1e293b;font-size:0.97rem; word-break: break-word; overflow-wrap: break-word; }
  .rte-page .ProseMirror a  { color:#2563eb;text-decoration:underline;text-underline-offset:3px; }
  .rte-page .ProseMirror ul { list-style:disc;margin:1rem 0;padding-left:1.5rem;color:#1e293b; }
  .rte-page .ProseMirror ol { list-style:decimal;margin:1rem 0;padding-left:1.5rem;color:#1e293b; }
  .rte-page .ProseMirror li { margin-bottom:0.4rem;line-height:1.7; }
  .rte-page .ProseMirror blockquote { border-left:4px solid #cbd5e1;padding-left:1.25rem;margin:1.5rem 0;font-style:italic;color:#475569; }
  .rte-page .ProseMirror hr { border:none;border-top:1px solid #e2e8f0;margin:2rem 0; }
  .rte-page .ProseMirror img { max-width:100%;height:auto;border-radius:8px; }

  .dark .rte-page .ProseMirror h1 { color: #f8fafc; }
  .dark .rte-page .ProseMirror h2 { color: #f1f5f9; }
  .dark .rte-page .ProseMirror h3 { color: #e2e8f0; }
  .dark .rte-page .ProseMirror p,
  .dark .rte-page .ProseMirror li { color: #cbd5e1; }
  .dark .rte-page .ProseMirror a { color: #60a5fa; }
  .dark .rte-page .ProseMirror blockquote { border-left-color: #475569; color: #94a3b8; }
  .dark .rte-page .ProseMirror hr { border-top-color: #334155; }
`;

// ── Toolbar Component ──────────────────────────────────────────────────
function EditorToolbar({ editor, isFullscreen, setIsFullscreen }) {
  const setImageAlign = useCallback((align) => {
    if (!editor) return;
    const { state, dispatch } = editor.view;
    const node = state.doc.nodeAt(state.selection.from);
    if (node && node.type.name === 'image') {
      dispatch(state.tr.setNodeMarkup(state.selection.from, null, { ...node.attrs, align }));
    }
  }, [editor]);

  const handleSetLink = () => {
    if (!editor) return;
    const url = window.prompt('Enter URL:');
    if (url === null) return;
    if (!url) { editor.chain().focus().extendMarkRange('link').unsetLink().run(); return; }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const isActive = !!editor;
  const imgSel = isActive && editor.isActive('image');

  return (
    <div className="sticky top-0 z-30 flex flex-wrap items-center gap-0.5 px-4 py-2 bg-white/95 dark:bg-[#14223A]/95 backdrop-blur border-b border-slate-200 dark:border-white/10">
      {isFullscreen && (
        <>
          <button 
            onClick={() => setIsFullscreen(false)} 
            className="flex items-center gap-1.5 px-3 py-1.5 mr-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            <ArrowLeft size={16} /> Exit Fullscreen
          </button>
          <div className="w-[1px] h-6 bg-slate-200 dark:bg-slate-700 mx-1" />
        </>
      )}

      {isActive ? (
        <>
          {/* Headings */}
          <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive('heading', { level: 1 })} title="Heading 1">H1</Btn>
          <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="Heading 2">H2</Btn>
          <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} title="Heading 3">H3</Btn>
          <Sep />
          {/* Formatting */}
          <Btn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Bold"><strong>B</strong></Btn>
          <Btn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Italic"><em>I</em></Btn>
          <Btn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} title="Underline"><u>U</u></Btn>
          <Btn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title="Strikethrough"><s>S</s></Btn>
          <Sep />
          {/* Alignment */}
          <Btn onClick={() => editor.chain().focus().setTextAlign('left').run()} active={editor.isActive({ textAlign: 'left' })} title="Align Left">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M3 5h18v2H3zm0 4h12v2H3zm0 4h18v2H3zm0 4h12v2H3z"/></svg>
          </Btn>
          <Btn onClick={() => editor.chain().focus().setTextAlign('center').run()} active={editor.isActive({ textAlign: 'center' })} title="Align Center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M3 5h18v2H3zm3 4h12v2H6zm-3 4h18v2H3zm3 4h12v2H6z"/></svg>
          </Btn>
          <Btn onClick={() => editor.chain().focus().setTextAlign('right').run()} active={editor.isActive({ textAlign: 'right' })} title="Align Right">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M3 5h18v2H3zm6 4h12v2H9zm-6 4h18v2H3zm6 4h12v2H9z"/></svg>
          </Btn>
          <Sep />
          {/* Lists */}
          <Btn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Bullet List">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><circle cx="4" cy="6" r="2"/><path d="M8 5h13v2H8zm-4 6a2 2 0 110 4 2 2 0 010-4zm4 1h13v2H8zm-4 5a2 2 0 110 4 2 2 0 010-4zm4 1h13v2H8z"/></svg>
          </Btn>
          <Btn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Numbered List">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M4 6H2v-.5h1V5H2v-.5h2V4H1v3h3zm-2 5h2v.5H3V12H2v-.5zm0 4h2v.5H2v.5h2v.5H2v.5h2V17H2zM6 5h13v2H6zm0 6h13v2H6zm0 6h13v2H6z"/></svg>
          </Btn>
          <Sep />
          {/* Quote / HR */}
          <Btn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="Blockquote">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z"/></svg>
          </Btn>
          <Btn onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Horizontal Rule">—</Btn>
          <Sep />
          {/* Link */}
          <Btn onClick={handleSetLink} active={editor.isActive('link')} title="Insert Link">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>
          </Btn>
          <Btn onClick={() => editor.chain().focus().unsetLink().run()} disabled={!editor.isActive('link')} title="Remove Link">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18.36 6.64a9 9 0 01-1.06 13.56M5.64 17.36a9 9 0 011.06-13.56"/><line x1="2" y1="2" x2="22" y2="22"/></svg>
          </Btn>
          <Sep />
          {/* Image Alignment Context */}
          {imgSel && (
            <div className="flex items-center bg-brand-50 dark:bg-brand-900/20 rounded px-1 ml-2 border border-brand-100 dark:border-brand-800">
              <Btn onClick={() => setImageAlign('left')} active={editor.getAttributes('image').align === 'left'} title="Image Left"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="8" width="6" height="8" rx="1"/><line x1="11" y1="9" x2="21" y2="9" stroke="currentColor" strokeWidth="2"/><line x1="11" y1="12" x2="21" y2="12" stroke="currentColor" strokeWidth="2"/><line x1="11" y1="15" x2="21" y2="15" stroke="currentColor" strokeWidth="2"/></svg></Btn>
              <Btn onClick={() => setImageAlign('center')} active={editor.getAttributes('image').align === 'center'} title="Image Center"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="8" width="12" height="8" rx="1"/><line x1="3" y1="6" x2="21" y2="6" stroke="currentColor" strokeWidth="2"/><line x1="3" y1="18" x2="21" y2="18" stroke="currentColor" strokeWidth="2"/></svg></Btn>
              <Btn onClick={() => setImageAlign('right')} active={editor.getAttributes('image').align === 'right'} title="Image Right"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="15" y="8" width="6" height="8" rx="1"/><line x1="3" y1="9" x2="13" y2="9" stroke="currentColor" strokeWidth="2"/><line x1="3" y1="12" x2="13" y2="12" stroke="currentColor" strokeWidth="2"/><line x1="3" y1="15" x2="13" y2="15" stroke="currentColor" strokeWidth="2"/></svg></Btn>
            </div>
          )}
        </>
      ) : (
        <span className="text-sm text-slate-400 px-2 font-medium">Select a page below to edit</span>
      )}

      <div className="flex-1" />
      
      {!isFullscreen && (
        <button onClick={() => setIsFullscreen(true)} className="p-2 ml-2 text-slate-400 hover:text-slate-600 transition-colors" title="Fullscreen">
          <Maximize size={18} />
        </button>
      )}
    </div>
  );
}

// ── Single Page Editor Component ──────────────────────────────────────────
function PageEditor({ initialContent, pageIndex, onChange, onFocus, onRemove, active, onEditorReady }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      AlignableImage.configure({ inline: false, allowBase64: false }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      TipTapLink.configure({ openOnClick: false }),
      Underline,
      Placeholder.configure({ placeholder: 'Start writing your page content...' }),
    ],
    content: initialContent,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    onFocus: ({ editor }) => onFocus(editor),
    editorProps: { attributes: { class: 'ProseMirror' } },
  });

  useEffect(() => {
    if (editor && onEditorReady) {
      onEditorReady(editor, pageIndex);
    }
  }, [editor, pageIndex, onEditorReady]);

  // Overflow Detection
  useEffect(() => {
    if (!editor) return;
    const checkOverflow = () => {
      const el = document.getElementById(`page-${pageIndex}`);
      // A4 at 96 DPI is ~1123px. Padding is 160px. Let's trigger if scrollHeight > 1123.
      if (el && el.scrollHeight > 1123) {
         if (editor.view.dom.dataset.overflowing !== "true") {
            editor.view.dom.dataset.overflowing = "true";
            // Dispatch a custom event to the parent
            const event = new CustomEvent('page-overflow', { detail: { pageIndex } });
            document.dispatchEvent(event);
         }
      } else {
         editor.view.dom.dataset.overflowing = "false";
      }
    };
    editor.on('update', checkOverflow);
    return () => editor.off('update', checkOverflow);
  }, [editor, pageIndex]);

  return (
    <div id={`page-${pageIndex}`} className={`rte-page group transition-shadow ${active ? 'ring-2 ring-brand-500 shadow-lg' : ''}`}>
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <button onClick={onRemove} className="p-2 bg-white text-red-500 hover:bg-red-50 border border-slate-200 rounded-lg shadow-sm" title="Delete Page">
          <Trash2 size={16} />
        </button>
      </div>
      <div className="absolute -left-12 top-24 font-bold text-slate-400 w-8 text-right">
        {pageIndex + 1}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}

// ── Main Multi-Page Editor Component ──────────────────────────────────────
export default function RichTextEditor({ value, onChange, isFullscreen, setIsFullscreen }) {
  const [pages, setPages] = useState([]);
  const [activePageIndex, setActivePageIndex] = useState(0);
  const [editorsMap, setEditorsMap] = useState({});
  const [initialized, setInitialized] = useState(false);
  const [pendingFocusPage, setPendingFocusPage] = useState(null);

  // Initialize pages array from the single string value
  useEffect(() => {
    if (!initialized && value !== undefined) {
      const html = mdToHtml(value);
      // Split using <hr> tag which indicates our page breaks
      let parsedPages = html.split(/<hr[^>]*>/i).map(p => p.trim());
      if (parsedPages.length === 0 || (parsedPages.length === 1 && !parsedPages[0])) {
        parsedPages = [''];
      }
      setPages(parsedPages);
      setInitialized(true);
    }
  }, [value, initialized]);

  // Handle Overflow auto-jump
  useEffect(() => {
    const handleOverflowEvent = (e) => {
       const index = e.detail.pageIndex;
       
       // Force blur the current editor so user stops typing into it
       const currentEditor = editorsMap[index];
       if (currentEditor) {
         currentEditor.commands.blur();
       }
       
       // If it's the last page, we add a new one
       if (index === pages.length - 1) {
          setPages(prev => {
             const newPages = [...prev, ''];
             onChange(serializePages(newPages));
             return newPages;
          });
       }

       // Set pending focus so it runs once the editor is mounted and ready
       setPendingFocusPage(index + 1);
    };

    document.addEventListener('page-overflow', handleOverflowEvent);
    return () => document.removeEventListener('page-overflow', handleOverflowEvent);
  }, [pages.length, onChange]);

  // Execute pending focus when new editor mounts
  useEffect(() => {
    if (pendingFocusPage !== null) {
      const editorToFocus = editorsMap[pendingFocusPage];
      if (editorToFocus) {
        editorToFocus.commands.focus('start');
        document.getElementById(`page-${pendingFocusPage}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setPendingFocusPage(null);
      }
    }
  }, [editorsMap, pendingFocusPage]);

  const serializePages = (pagesArray) => {
    // Join pages with an HR tag, which serves as the physical delimiter
    return pagesArray.join('<hr data-page-break>');
  };

  const updatePage = (index, newHtml) => {
    const newPages = [...pages];
    newPages[index] = newHtml;
    setPages(newPages);
    onChange(serializePages(newPages));
  };

  const addPage = () => {
    const newPages = [...pages, ''];
    setPages(newPages);
    onChange(serializePages(newPages));
    setTimeout(() => {
      document.getElementById(`page-${newPages.length - 1}`)?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const removePage = (index) => {
    if (pages.length <= 1) return;
    if (!window.confirm('Are you sure you want to delete this page?')) return;
    const newPages = pages.filter((_, i) => i !== index);
    setPages(newPages);
    onChange(serializePages(newPages));
    // Clean up editor map for removed index, though not strictly necessary
    setEditorsMap(prev => {
      const next = { ...prev };
      delete next[index];
      return next;
    });
    setActivePageIndex(Math.max(0, index - 1));
  };

  const scrollToPage = (index) => {
    document.getElementById(`page-${index}`)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleFocus = (editor, index) => {
    setActivePageIndex(index);
  };

  const handleEditorReady = useCallback((editor, index) => {
    setEditorsMap(prev => ({ ...prev, [index]: editor }));
  }, []);

  const computedActiveEditor = editorsMap[activePageIndex];

  const editorContent = (
    <div className={`flex bg-slate-50 dark:bg-[#0d1829] ${isFullscreen ? 'fixed inset-0 z-[9999] w-screen h-screen' : 'h-[800px] border border-slate-200 dark:border-white/5 rounded-2xl overflow-hidden'}`}>
      <style>{PAGE_CSS}</style>

      {/* Left Sidebar (Navigation Pane) */}
      <div className="w-64 bg-white dark:bg-[#14223A] border-r border-slate-200 dark:border-white/10 flex flex-col h-full flex-shrink-0 z-20 shadow-sm relative">
        <div className="p-4 font-bold text-slate-800 dark:text-slate-100 border-b border-slate-200 dark:border-white/10 flex items-center gap-2">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
          Pages
        </div>
        <div className="p-4 flex-1 overflow-y-auto space-y-3">
          {pages.map((_, i) => (
            <button
              key={i}
              onClick={() => scrollToPage(i)}
              className={`w-full text-left p-3 rounded-lg border text-sm font-medium transition-all flex flex-col gap-1
                ${activePageIndex === i 
                  ? 'bg-brand-50 border-brand-500 text-brand-700 dark:bg-brand-900/30 dark:border-brand-500 dark:text-brand-300 shadow-sm' 
                  : 'bg-white border-slate-200 text-slate-600 hover:border-brand-300 hover:shadow-sm dark:bg-[#1e2d45] dark:border-white/5 dark:text-slate-300'
                }`}
            >
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Page {i + 1}</span>
              <span className="truncate text-xs text-slate-400">Content Block</span>
            </button>
          ))}
          <button 
            onClick={addPage} 
            className="w-full mt-4 flex items-center justify-center gap-2 p-3 text-sm font-medium text-brand-600 border-2 border-dashed border-brand-200 hover:bg-brand-50 hover:border-brand-400 rounded-lg transition-all dark:border-brand-800 dark:hover:bg-brand-900/20"
          >
            <Plus size={16} /> Add Page
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full relative">
        <EditorToolbar 
          editor={computedActiveEditor} 
          isFullscreen={isFullscreen} 
          setIsFullscreen={setIsFullscreen} 
        />
        
        <div className="flex-1 rte-canvas py-8" id="editor-scroll-container">
          {pages.map((content, i) => (
            <PageEditor
              key={i}
              pageIndex={i}
              initialContent={content}
              onChange={(html) => updatePage(i, html)}
              onFocus={(ed) => handleFocus(ed, i)}
              onEditorReady={handleEditorReady}
              onRemove={() => removePage(i)}
              active={activePageIndex === i}
            />
          ))}
        </div>
      </div>
    </div>
  );

  if (isFullscreen && typeof document !== 'undefined') {
    return createPortal(editorContent, document.body);
  }

  return editorContent;
}
