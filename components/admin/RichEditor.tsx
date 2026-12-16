"use client";

import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Placeholder } from "@tiptap/extensions";
import { useRef, useState } from "react";
import { uploadImage } from "./api";

export default function RichEditor({
  value,
  onChange,
  placeholder = "Write something…",
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Image,
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    immediatelyRender: false,
    editorProps: { attributes: { class: "prose rte-content" } },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });

  return (
    <div className="rte">
      {editor ? <Toolbar editor={editor} /> : <div className="rte-toolbar" />}
      <EditorContent editor={editor} />
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      code: e.isActive("code"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      codeBlock: e.isActive("codeBlock"),
      link: e.isActive("link"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });

  function setLink() {
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link URL (leave empty to remove)", previous ?? "https://");
    if (url === null) return;
    if (url.trim() === "") editor.chain().focus().extendMarkRange("link").unsetLink().run();
    else editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  }

  async function insertImage(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const src = await uploadImage(file);
      editor.chain().focus().setImage({ src, alt: file.name.replace(/\.[^.]+$/, "") }).run();
    } catch (e) {
      window.alert(e instanceof Error ? e.message : String(e));
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  const c = () => editor.chain().focus();

  return (
    <div className="rte-toolbar" role="toolbar" aria-label="Formatting">
      <Btn label="Bold" active={s.bold} onClick={() => c().toggleBold().run()}>
        <b>B</b>
      </Btn>
      <Btn label="Italic" active={s.italic} onClick={() => c().toggleItalic().run()}>
        <i>I</i>
      </Btn>
      <Btn label="Underline" active={s.underline} onClick={() => c().toggleUnderline().run()}>
        <u>U</u>
      </Btn>
      <Btn label="Strikethrough" active={s.strike} onClick={() => c().toggleStrike().run()}>
        <s>S</s>
      </Btn>
      <Btn label="Inline code" active={s.code} onClick={() => c().toggleCode().run()}>
        <code>{"<>"}</code>
      </Btn>
      <Sep />
      <Btn label="Heading" active={s.h2} onClick={() => c().toggleHeading({ level: 2 }).run()}>
        H2
      </Btn>
      <Btn label="Subheading" active={s.h3} onClick={() => c().toggleHeading({ level: 3 }).run()}>
        H3
      </Btn>
      <Btn label="Bullet list" active={s.bullet} onClick={() => c().toggleBulletList().run()}>
        • list
      </Btn>
      <Btn label="Numbered list" active={s.ordered} onClick={() => c().toggleOrderedList().run()}>
        1. list
      </Btn>
      <Btn label="Quote" active={s.quote} onClick={() => c().toggleBlockquote().run()}>
        “ ”
      </Btn>
      <Btn label="Code block" active={s.codeBlock} onClick={() => c().toggleCodeBlock().run()}>
        {"{ }"}
      </Btn>
      <Btn label="Divider" onClick={() => c().setHorizontalRule().run()}>
        —
      </Btn>
      <Sep />
      <Btn label="Link" active={s.link} onClick={setLink}>
        link
      </Btn>
      <Btn label="Image" onClick={() => fileInput.current?.click()} disabled={uploading}>
        {uploading ? "…" : "image"}
      </Btn>
      <input ref={fileInput} type="file" accept="image/*" hidden onChange={(e) => insertImage(e.target.files?.[0])} />
      <Sep />
      <Btn label="Undo" onClick={() => c().undo().run()} disabled={!s.canUndo}>
        ↶
      </Btn>
      <Btn label="Redo" onClick={() => c().redo().run()} disabled={!s.canRedo}>
        ↷
      </Btn>
    </div>
  );
}

function Btn({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className={`rte-btn${active ? " active" : ""}`}
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function Sep() {
  return <span className="rte-sep" aria-hidden="true" />;
}
