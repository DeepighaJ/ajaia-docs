"use client";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";

function Btn({ editor, action, isActive, label, title }) {
  return (
    <button type="button" title={title} aria-label={title} className={isActive ? "tb active" : "tb"}
      onMouseDown={(e) => e.preventDefault()} onClick={action} disabled={!editor.isEditable}>
      {label}
    </button>
  );
}

export default function Editor({ content, editable, onChange }) {
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [1, 2, 3] } }), Underline],
    content,
    editable,
    immediatelyRender: false,
    onUpdate: ({ editor }) => onChange?.(editor.getHTML()),
  });
  if (!editor) return <p>Loading editor…</p>;
  const c = () => editor.chain().focus();

  return (
    <div className="editor-wrap">
      {editable && (
        <div className="toolbar" role="toolbar" aria-label="Formatting">
          <Btn editor={editor} label={<b>B</b>} title="Bold" isActive={editor.isActive("bold")} action={() => c().toggleBold().run()} />
          <Btn editor={editor} label={<i>I</i>} title="Italic" isActive={editor.isActive("italic")} action={() => c().toggleItalic().run()} />
          <Btn editor={editor} label={<u>U</u>} title="Underline" isActive={editor.isActive("underline")} action={() => c().toggleUnderline().run()} />
          <span className="sep" />
          <Btn editor={editor} label="H1" title="Heading 1" isActive={editor.isActive("heading", { level: 1 })} action={() => c().toggleHeading({ level: 1 }).run()} />
          <Btn editor={editor} label="H2" title="Heading 2" isActive={editor.isActive("heading", { level: 2 })} action={() => c().toggleHeading({ level: 2 }).run()} />
          <Btn editor={editor} label="H3" title="Heading 3" isActive={editor.isActive("heading", { level: 3 })} action={() => c().toggleHeading({ level: 3 }).run()} />
          <span className="sep" />
          <Btn editor={editor} label="• List" title="Bulleted list" isActive={editor.isActive("bulletList")} action={() => c().toggleBulletList().run()} />
          <Btn editor={editor} label="1. List" title="Numbered list" isActive={editor.isActive("orderedList")} action={() => c().toggleOrderedList().run()} />
          <span className="sep" />
          <Btn editor={editor} label="↶" title="Undo" action={() => c().undo().run()} />
          <Btn editor={editor} label="↷" title="Redo" action={() => c().redo().run()} />
        </div>
      )}
      <EditorContent editor={editor} className="editor" />
    </div>
  );
}
