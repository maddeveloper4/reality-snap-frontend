import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TipTapImage from '@tiptap/extension-image';
import TextAlign from '@tiptap/extension-text-align';
import TipTapLink from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import { Node, mergeAttributes } from '@tiptap/core';
import { useEffect, useCallback, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Maximize, Minimize, FileMinus, ArrowLeft } from 'lucide-react';

// ── Page Break Extension ──────────────────────────────────────────────────────
const PageBreak = Node.create({
  name: 'pageBreak',
  group: 'block',
  parseHTML() {
    return [{ tag: 'hr[data-page-break]' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ['hr', mergeAttributes(HTMLAttributes, { 'data-page-break': '' })];
  },
  addCommands() {
    return {
      setPageBreak: () => ({ chain }) => {
        return chain().insertContent({ type: this.name }).focus().run();
      },
    };
  },
});

// ── Convert legacy markdown content to HTML for the editor ────────────────────
function mdToHtml(input) {
  if (!input) return '';
  // Already proper HTML with no markdown headings - pass through
  if (!/(^|\n)#{1,3}\s/.test(input) && /<[a-z]/i.test(input)) return input;

  // Process line by line for reliability, but first ensure markdown headings start on a new line
  // because legacy data might be one giant string with ' ## Heading' embedded.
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
    // line that already is an html tag — pass through
    if (/^<[a-zA-Z]/.test(line)) { out.push(line); continue; }
    // plain text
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

function Sep() {
  return <div className="w-px h-5 bg-slate-300/60 dark:bg-white/10 mx-1 self-center flex-shrink-0" />;
}

// ── Inline CSS for page canvas ────────────────────────────────────────────────
const PAGE_CSS = `
  .rte-canvas {
    background: #dde1e7;
    overflow-y: scroll;
    height: 70vh; /* Fixed height to force internal scrollbar */
    max-height: 800px;
    scroll-behavior: smooth;
    /* Custom scrollbar to make it obvious */
    scrollbar-width: thin;
    scrollbar-color: #94a3b8 transparent;
  }
  .rte-canvas::-webkit-scrollbar { width: 14px; background: #cbd5e1; }
  .rte-canvas::-webkit-scrollbar-thumb { background-color: #64748b; border-radius: 7px; border: 3px solid #cbd5e1; }
  .dark .rte-canvas { background: #0d1829; scrollbar-color: #475569 #1e293b; }
  .dark .rte-canvas::-webkit-scrollbar { background: #1e293b; }
  .dark .rte-canvas::-webkit-scrollbar-thumb { background-color: #475569; border-color: #1e293b; }

  .rte-page {
    width: 794px;
    margin: 60px auto 40px auto;
    padding: 80px 90px;
    position: relative;
    background-color: #fff;
    box-shadow: 0 0 15px rgba(0,0,0,0.05);
    min-height: 1123px;
  }
  .dark .rte-page {
    background-color: #1e2d45;
    box-shadow: 0 0 20px rgba(0,0,0,0.4);
  }

  /* Physical Page Break Node */
  hr[data-page-break] {
    display: block;
    height: 40px;
    background-color: #dde1e7;
    border: none;
    width: calc(100% + 180px);
    margin-left: -90px;
    margin-top: 80px;
    margin-bottom: 80px;
    box-shadow: inset 0 2px 4px rgba(0,0,0,0.02), 0 -1px 2px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.05);
    cursor: default;
  }
  .dark hr[data-page-break] {
    background-color: #0d1829;
    box-shadow: inset 0 2px 4px rgba(0,0,0,0.2), 0 -1px 2px rgba(0,0,0,0.5), 0 1px 2px rgba(0,0,0,0.5);
  }

  /* page-number chips at each break */
  .rte-page-label {
    position: absolute;
    right: -72px;
    font-size: 10px;
    color: #94a3b8;
    letter-spacing: 0.05em;
    pointer-events: none;
    user-select: none;
  }

  /* ProseMirror content */
  .rte-page .ProseMirror { outline: none; min-height: 900px; }
  .rte-page .ProseMirror h1 { font-size:2.2rem;font-weight:700;margin:1.5rem 0 0.75rem;font-family:Georgia,serif;line-height:1.2;color:#111827; }
  .rte-page .ProseMirror h2 { font-size:1.6rem;font-weight:700;margin:1.5rem 0 0.6rem;font-family:Georgia,serif;color:#111827; }
  .rte-page .ProseMirror h3 { font-size:1.25rem;font-weight:600;margin:1.2rem 0 0.4rem;color:#1f2937; }
  .rte-page .ProseMirror p  { margin:0.8rem 0;line-height:1.85;color:#1e293b;font-size:0.97rem; }
  .rte-page .ProseMirror ul { list-style:disc;padding-left:1.6rem;margin:0.8rem 0; }
  .rte-page .ProseMirror ol { list-style:decimal;padding-left:1.6rem;margin:0.8rem 0; }
  .rte-page .ProseMirror li { margin:0.3rem 0;line-height:1.7; }
  .rte-page .ProseMirror blockquote {
    border-left:3px solid #0E9B00;padding-left:1.2rem;margin:1.2rem 0;
    color:#4b5563;font-style:italic;
  }
  .rte-page .ProseMirror a { color:#0E9B00;text-decoration:underline; }
  .rte-page .ProseMirror hr { border:none;border-top:1px solid #e5e7eb;margin:2rem 0; }
  .rte-page .ProseMirror img { max-width:100%; }
  .rte-page .ProseMirror p.is-editor-empty:first-child::before {
    color:#9ca3af;content:attr(data-placeholder);float:left;height:0;pointer-events:none;
  }
  .dark .rte-page .ProseMirror h1,
  .dark .rte-page .ProseMirror h2,
  .dark .rte-page .ProseMirror h3 { color:#f1f5f9; }
  .dark .rte-page .ProseMirror p { color:#e2e8f0; }
  .dark .rte-page .ProseMirror blockquote { color:#94a3b8; }
  /* Selection color */
  .rte-page .ProseMirror ::selection { background:#0E9B0033; }
`;

// ── Component ─────────────────────────────────────────────────────────────────
export default function RichTextEditor({ value, onChange, onImageUpload, uploadingImage }) {
  const toolbarRef = useRef(null);
  const canvasRef = useRef(null);
  const initialised = useRef(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      AlignableImage.configure({ inline: false, allowBase64: false }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      TipTapLink.configure({ openOnClick: false }),
      Underline,
      PageBreak,
      Placeholder.configure({ placeholder: 'Start writing your article here...' }),
    ],
    content: mdToHtml(value),
    onUpdate: ({ editor: ed }) => { onChange(ed.getHTML()); },
    editorProps: { attributes: { class: 'ProseMirror' } },
  });

  // Sync external changes (e.g. article load)
  useEffect(() => {
    if (!editor || value === undefined) return;
    const html = mdToHtml(value);
    if (html !== editor.getHTML()) {
      editor.commands.setContent(html, false);
    }
  }, [value, editor]);

  const setImageAlign = useCallback((align) => {
    if (!editor) return;
    const { state, dispatch } = editor.view;
    const node = state.doc.nodeAt(state.selection.from);
    if (node && node.type.name === 'image') {
      dispatch(state.tr.setNodeMarkup(state.selection.from, null, { ...node.attrs, align }));
    }
  }, [editor]);

  const handleSetLink = () => {
    const url = window.prompt('Enter URL:');
    if (url === null) return;
    if (!url) { editor.chain().focus().extendMarkRange('link').unsetLink().run(); return; }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  if (!editor) return (
    <div className="page-editor-canvas" style={{ minHeight: 600 }}>
      <div className="editor-page" style={{ minHeight: 600 }} />
    </div>
  );

  const imgSel = editor.isActive('image');

  const editorContent = (
    <div className={`flex flex-col transition-all bg-[#dde1e7] dark:bg-[#0d1829] ${isFullscreen ? 'fixed inset-0 z-[9999] w-screen h-screen overflow-hidden' : ''}`}>
      <style>{PAGE_CSS}</style>

      {/* ── Sticky Toolbar ── */}
      <div
        ref={toolbarRef}
        className={`sticky ${isFullscreen ? 'top-0' : 'top-[57px]'} z-30 flex flex-wrap items-center gap-0.5 px-4 py-2 bg-white/95 dark:bg-[#14223A]/95 backdrop-blur border-b border-slate-200 dark:border-white/10`}
      >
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
        <Btn onClick={handleSetLink} active={editor.isActive('link')} title="Insert/Edit Link">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>
        </Btn>
        <Sep />
        {/* Image */}
        <label
          title="Insert Image"
          className={'flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-sm font-medium cursor-pointer transition-all ' + (uploadingImage ? 'opacity-50 cursor-wait text-slate-400' : 'text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20')}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
          {uploadingImage ? 'Uploading...' : 'Image'}
          <input type="file" className="hidden" accept="image/*" onChange={onImageUpload} disabled={uploadingImage} />
        </label>

        {/* Image align (contextual) */}
        {imgSel && (
          <>
            <Sep />
            <span className="text-[10px] text-slate-400 uppercase tracking-wider px-1">Img align</span>
            <Btn onClick={() => setImageAlign('left')} title="Float image left">◧ L</Btn>
            <Btn onClick={() => setImageAlign('center')} title="Center image">⬛ C</Btn>
            <Btn onClick={() => setImageAlign('right')} title="Float image right">◨ R</Btn>
          </>
        )}

        {/* Undo / Redo */}
        <div className="ml-auto flex items-center gap-1">
          <Btn onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} title="Undo (Ctrl+Z)">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 00-9-9 9 9 0 00-6 2.3L3 13"/></svg>
          </Btn>
          <Btn onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} title="Redo (Ctrl+Y)">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 7v6h-6"/><path d="M3 17a9 9 0 019-9 9 9 0 016 2.3L21 13"/></svg>
          </Btn>
          <Sep />
          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-colors"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
          </button>
        </div>
      </div>

      {/* ── Scrollable Page Canvas ── */}
      <div 
        ref={canvasRef} 
        className="rte-canvas" 
        style={isFullscreen ? { height: 'calc(100vh - 57px)', maxHeight: 'none' } : {}}
        onClick={() => editor.commands.focus()}
      >
        {/* Page 1 label */}
        <div className="relative" style={{ width: 794, margin: '0 auto' }}>
          <span className="rte-page-label" style={{ top: 28 }}>Page 1</span>
        </div>

        <div className="rte-page">
          <EditorContent editor={editor} />
        </div>

        <div className="pb-8" />
      </div>
    </div>
  );

  if (isFullscreen && typeof document !== 'undefined') {
    return createPortal(editorContent, document.body);
  }

  return editorContent;
}
