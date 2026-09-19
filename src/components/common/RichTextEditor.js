import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TipTapImage from '@tiptap/extension-image';
import TextAlign from '@tiptap/extension-text-align';
import TipTapLink from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import { useEffect, useCallback } from 'react';

const styleMap = {
  left: 'float:left;margin:0 1.5rem 1rem 0;max-width:50%;',
  right: 'float:right;margin:0 0 1rem 1.5rem;max-width:50%;',
  center: 'display:block;margin:1.5rem auto;max-width:100%;',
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

function Btn({ onClick, active, title, children, disabled }) {
  const base = 'px-2 py-1.5 rounded text-sm font-medium transition-colors ';
  const col = active
    ? 'bg-brand-600 text-white'
    : 'text-slate-600 dark:text-[#B4BFBA] hover:bg-slate-100 dark:hover:bg-slate-700';
  const dis = disabled ? ' opacity-40 cursor-not-allowed' : '';
  return (
    <button
      type="button"
      onMouseDown={(e) => { e.preventDefault(); onClick(); }}
      disabled={disabled}
      title={title}
      className={base + col + dis}
    >
      {children}
    </button>
  );
}

function Sep() {
  return <div className="w-px h-6 bg-slate-200 dark:bg-white/10 mx-1 self-center" />;
}

export default function RichTextEditor({ value, onChange, onImageUpload, uploadingImage }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      AlignableImage.configure({ inline: false, allowBase64: false }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      TipTapLink.configure({ openOnClick: false }),
      Underline,
      Placeholder.configure({ placeholder: 'Start writing your article...' }),
    ],
    content: value || '',
    onUpdate: ({ editor: ed }) => { onChange(ed.getHTML()); },
    editorProps: {
      attributes: { class: 'rich-editor-content focus:outline-none min-h-[350px] px-6 py-5' },
    },
  });

  useEffect(() => {
    if (editor && value !== undefined && value !== editor.getHTML()) {
      editor.commands.setContent(value || '', false);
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
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  if (!editor) return null;
  const imgSel = editor.isActive('image');

  const editorCss = [
    '.rich-editor-content{color:#1e293b}',
    '.dark .rich-editor-content{color:#F5F7F6}',
    '.ProseMirror:focus{outline:none}',
    '.rich-editor-content h1{font-size:2rem;font-weight:700;margin:1.5rem 0 0.75rem;font-family:Georgia,serif}',
    '.rich-editor-content h2{font-size:1.5rem;font-weight:700;margin:1.25rem 0 0.5rem;font-family:Georgia,serif}',
    '.rich-editor-content h3{font-size:1.2rem;font-weight:600;margin:1rem 0 0.5rem}',
    '.rich-editor-content p{margin:0.75rem 0;line-height:1.8}',
    '.rich-editor-content ul{list-style:disc;padding-left:1.5rem;margin:0.75rem 0}',
    '.rich-editor-content ol{list-style:decimal;padding-left:1.5rem;margin:0.75rem 0}',
    '.rich-editor-content li{margin:0.25rem 0}',
    '.rich-editor-content blockquote{border-left:3px solid #0E9B00;padding-left:1rem;margin:1rem 0;color:#626A78;font-style:italic}',
    '.rich-editor-content a{color:#0E9B00;text-decoration:underline}',
    '.rich-editor-content hr{border:none;border-top:1px solid #e2e8f0;margin:1.5rem 0}',
    '.rich-editor-content img{max-width:100%;border-radius:8px}',
    '.ProseMirror p.is-editor-empty:first-child::before{color:#adb5bd;content:attr(data-placeholder);float:left;height:0;pointer-events:none}',
  ].join('\n');

  return (
    <div className="border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden bg-white dark:bg-[#14223A]">
      <div className="flex flex-wrap items-center gap-0.5 px-3 py-2 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0f1c31]">
        <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive('heading', { level: 1 })} title="H1">H1</Btn>
        <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="H2">H2</Btn>
        <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} title="H3">H3</Btn>
        <Sep />
        <Btn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Bold"><strong>B</strong></Btn>
        <Btn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Italic"><em>I</em></Btn>
        <Btn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} title="Underline"><u>U</u></Btn>
        <Btn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title="Strike"><s>S</s></Btn>
        <Sep />
        <Btn onClick={() => editor.chain().focus().setTextAlign('left').run()} active={editor.isActive({ textAlign: 'left' })} title="Align Left">Left</Btn>
        <Btn onClick={() => editor.chain().focus().setTextAlign('center').run()} active={editor.isActive({ textAlign: 'center' })} title="Center">Center</Btn>
        <Btn onClick={() => editor.chain().focus().setTextAlign('right').run()} active={editor.isActive({ textAlign: 'right' })} title="Align Right">Right</Btn>
        <Sep />
        <Btn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Bullets">Bullets</Btn>
        <Btn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Numbered">Numbered</Btn>
        <Sep />
        <Btn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="Quote">Quote</Btn>
        <Btn onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Divider">Divider</Btn>
        <Sep />
        <Btn onClick={handleSetLink} active={editor.isActive('link')} title="Link">Link</Btn>
        <Sep />
        <label
          title="Insert Image"
          className={'px-2 py-1.5 rounded text-sm font-medium cursor-pointer flex items-center gap-1 ' + (uploadingImage ? 'opacity-50 cursor-wait text-slate-400' : 'text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20')}
        >
          {uploadingImage ? 'Uploading...' : '+ Image'}
          <input type="file" className="hidden" accept="image/*" onChange={onImageUpload} disabled={uploadingImage} />
        </label>
        {imgSel && (
          <>
            <Sep />
            <span className="text-xs text-slate-400 px-1">Img:</span>
            <Btn onClick={() => setImageAlign('left')} title="Float Left">Float L</Btn>
            <Btn onClick={() => setImageAlign('center')} title="Center">Ctr</Btn>
            <Btn onClick={() => setImageAlign('right')} title="Float Right">Float R</Btn>
          </>
        )}
        <div className="ml-auto flex gap-0.5">
          <Btn onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} title="Undo">Undo</Btn>
          <Btn onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} title="Redo">Redo</Btn>
        </div>
      </div>
      <EditorContent editor={editor} />
      <style>{editorCss}</style>
    </div>
  );
}
