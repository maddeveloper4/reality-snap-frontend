import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import TextAlign from '@tiptap/extension-text-align';
import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import Placeholder from '@tiptap/extension-placeholder';
import { useEffect, useCallback } from 'react';

const AlignableImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      align: {
        default: 'center',
        parseHTML: element => element.getAttribute('data-align') || 'center',
        renderHTML: attributes => ({
          'data-align': attributes.align,
          style: attributes.align === 'left'
            ? 'float: left; margin: 0 1.5rem 1rem 0; max-width: 50%;'
            : attributes.align === 'right'
            ? 'float: right; margin: 0 0 1rem 1.5rem; max-width: 50%;'
            : 'display: block; margin: 1.5rem auto; max-width: 100%;',
        }),
      },
    };
  },
});

const ToolbarButton = ({ onClick, active, title, children, disabled }) => (
  <button
    type="button"
    onMouseDown={(e) => { e.preventDefault(); onClick(); }}
    disabled={disabled}
    title={title}
    className={px-2 py-1.5 rounded text-sm font-medium transition-colors  disabled:opacity-40 disabled:cursor-not-allowed}
  >
    {children}
  </button>
);

const Divider = () => (
  <div className="w-px h-6 bg-slate-200 dark:bg-white/10 mx-1 self-center" />
);

export default function RichTextEditor({ value, onChange, onImageUpload, uploadingImage }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      AlignableImage.configure({ inline: false, allowBase64: false }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Link.configure({ openOnClick: false }),
      Underline,
      Placeholder.configure({ placeholder: 'Start writing your article...' }),
    ],
    content: value || '',
    onUpdate: ({ editor }) => { onChange(editor.getHTML()); },
    editorProps: {
      attributes: { class: 'rich-editor-content focus:outline-none min-h-[350px] px-6 py-5 text-slate-800 dark:text-[#F5F7F6]' },
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || '', false);
    }
  }, [value, editor]);

  const setImageAlignment = useCallback((align) => {
    if (!editor) return;
    const { state, dispatch } = editor.view;
    const { selection } = state;
    const node = state.doc.nodeAt(selection.from);
    if (node && node.type.name === 'image') {
      dispatch(state.tr.setNodeMarkup(selection.from, null, { ...node.attrs, align }));
    }
  }, [editor]);

  const handleSetLink = () => {
    const url = window.prompt('Enter URL:');
    if (url === null) return;
    if (url === '') { editor.chain().focus().extendMarkRange('link').unsetLink().run(); return; }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  if (!editor) return null;
  const isImageSelected = editor.isActive('image');

  return (
    <div className="border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden bg-white dark:bg-[#14223A]">
      <div className="flex flex-wrap items-center gap-0.5 px-3 py-2 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0f1c31]">
        <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive('heading', { level: 1 })} title="Heading 1">H1</ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="Heading 2">H2</ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} title="Heading 3">H3</ToolbarButton>
        <Divider />
        <ToolbarButton onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Bold"><strong>B</strong></ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Italic"><em>I</em></ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} title="Underline"><u>U</u></ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title="Strikethrough"><s>S</s></ToolbarButton>
        <Divider />
        <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('left').run()} active={editor.isActive({ textAlign: 'left' })} title="Align Left">&#x2B05;</ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('center').run()} active={editor.isActive({ textAlign: 'center' })} title="Align Center">&#x2261;</ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('right').run()} active={editor.isActive({ textAlign: 'right' })} title="Align Right">&#x27A1;</ToolbarButton>
        <Divider />
        <ToolbarButton onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Bullet List">&#8226; List</ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Numbered List">1. List</ToolbarButton>
        <Divider />
        <ToolbarButton onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="Blockquote">&quot; &quot;</ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Horizontal Rule">&#8213;</ToolbarButton>
        <Divider />
        <ToolbarButton onClick={handleSetLink} active={editor.isActive('link')} title="Insert Link">&#128279;</ToolbarButton>
        <Divider />
        <label className={px-2 py-1.5 rounded text-sm font-medium transition-colors cursor-pointer flex items-center gap-1.5 } title="Insert Image">
          &#128444; {uploadingImage ? 'Uploading...' : 'Image'}
          <input type="file" className="hidden" accept="image/*" onChange={onImageUpload} disabled={uploadingImage} />
        </label>
        {isImageSelected && (
          <>
            <Divider />
            <span className="text-xs text-slate-400 px-1">Img:</span>
            <ToolbarButton onClick={() => setImageAlignment('left')} title="Float left">&#9703; Left</ToolbarButton>
            <ToolbarButton onClick={() => setImageAlignment('center')} title="Center">&#9632; Center</ToolbarButton>
            <ToolbarButton onClick={() => setImageAlignment('right')} title="Float right">&#9704; Right</ToolbarButton>
          </>
        )}
        <div className="ml-auto flex gap-0.5">
          <ToolbarButton onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} title="Undo">&#8617;</ToolbarButton>
          <ToolbarButton onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} title="Redo">&#8618;</ToolbarButton>
        </div>
      </div>
      <EditorContent editor={editor} />
      <style jsx global>{
        .rich-editor-content h1 { font-size: 2rem; font-weight: 700; margin: 1.5rem 0 0.75rem; font-family: Georgia, serif; line-height: 1.2; }
        .rich-editor-content h2 { font-size: 1.5rem; font-weight: 700; margin: 1.25rem 0 0.5rem; font-family: Georgia, serif; }
        .rich-editor-content h3 { font-size: 1.25rem; font-weight: 600; margin: 1rem 0 0.5rem; }
        .rich-editor-content p { margin: 0.75rem 0; line-height: 1.8; }
        .rich-editor-content ul { list-style: disc; padding-left: 1.5rem; margin: 0.75rem 0; }
        .rich-editor-content ol { list-style: decimal; padding-left: 1.5rem; margin: 0.75rem 0; }
        .rich-editor-content li { margin: 0.25rem 0; }
        .rich-editor-content blockquote { border-left: 3px solid #0E9B00; padding-left: 1rem; margin: 1rem 0; color: #626A78; font-style: italic; }
        .rich-editor-content a { color: #0E9B00; text-decoration: underline; }
        .rich-editor-content hr { border: none; border-top: 1px solid #e2e8f0; margin: 1.5rem 0; }
        .rich-editor-content img { max-width: 100%; border-radius: 8px; }
        .rich-editor-content p.is-editor-empty:first-child::before { color: #adb5bd; content: attr(data-placeholder); float: left; height: 0; pointer-events: none; }
        .dark .rich-editor-content blockquote { color: #B4BFBA; }
        .ProseMirror:focus { outline: none; }
        .ProseMirror p.is-editor-empty:first-child::before { color: #adb5bd; content: attr(data-placeholder); float: left; height: 0; pointer-events: none; }
      }</style>
    </div>
  );
}
