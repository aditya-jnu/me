"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Post } from "@/lib/types";
import { slugify } from "@/lib/utils";
import { loadContent, newId, saveContent, useSaver } from "./api";
import { Field, SaveBar, TagsField, TextField } from "./fields";
import RichEditor from "./RichEditor";

function blankPost(): Post {
  return {
    id: newId(),
    slug: "",
    title: "",
    excerpt: "",
    date: new Date().toISOString().slice(0, 10),
    tags: [],
    draft: true,
    content: "",
  };
}

export default function PostEditor({ id }: { id: string }) {
  const router = useRouter();
  const isNew = id === "new";
  const [post, setPost] = useState<Post | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Keep the slug in sync with the title until it is edited by hand or the post has been saved.
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const saver = useSaver();

  useEffect(() => {
    if (isNew) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- create a fresh draft on mount
      setPost(blankPost());
      return;
    }
    loadContent<Post[]>("posts")
      .then((posts) => {
        const found = posts.find((p) => p.id === id);
        if (found) setPost(found);
        else setError("Post not found.");
      })
      .catch((e: Error) => setError(e.message));
  }, [id, isNew]);

  if (error) return <p className="field-error">{error}</p>;
  if (!post) return <p className="muted">loading…</p>;

  function update(patch: Partial<Post>) {
    setPost((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...patch };
      if (!slugTouched && patch.title !== undefined) next.slug = slugify(patch.title);
      return next;
    });
    saver.markDirty();
  }

  function save() {
    saver.run(async () => {
      if (!post!.title.trim()) throw new Error("Add a title first.");
      const toSave = { ...post!, slug: slugify(post!.slug) || slugify(post!.title) };
      const posts = await loadContent<Post[]>("posts");
      const exists = posts.some((p) => p.id === toSave.id);
      await saveContent("posts", exists ? posts.map((p) => (p.id === toSave.id ? toSave : p)) : [toSave, ...posts]);
      setPost(toSave);
      setSlugTouched(true);
      if (isNew) router.replace(`/admin/blog/${toSave.id}`);
    });
  }

  return (
    <div className="editor">
      <div className="editor-head">
        <h1>
          <Link href="/admin/blog" className="muted">
            blog /
          </Link>{" "}
          {isNew ? "new post" : "edit post"}
        </h1>
        <SaveBar state={saver.state} dirty={saver.dirty} onSave={save}>
          {!isNew && (
            <a className="btn ghost" href={`/blog/${post.slug}`} target="_blank" rel="noreferrer">
              preview ↗
            </a>
          )}
        </SaveBar>
      </div>

      <input
        className="title-input"
        value={post.title}
        placeholder="Post title"
        onChange={(e) => update({ title: e.target.value })}
        autoFocus={isNew}
      />

      <RichEditor value={post.content} onChange={(content) => update({ content })} placeholder="Start writing…" />

      <details className="post-settings" open={isNew}>
        <summary>post settings</summary>
        <div className="grid-2">
          <TextField
            label="Slug"
            hint={`/blog/${post.slug || "…"}`}
            value={post.slug}
            onChange={(slug) => {
              setSlugTouched(true);
              // Light cleanup while typing; slugify() runs on save.
              update({ slug: slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-{2,}/g, "-") });
            }}
          />
          <TextField label="Date" type="date" value={post.date} onChange={(date) => update({ date })} />
        </div>
        <TextField
          label="Excerpt"
          hint="Shown in the post list and as the page description"
          multiline
          value={post.excerpt}
          onChange={(excerpt) => update({ excerpt })}
        />
        <TagsField label="Tags" value={post.tags} onChange={(tags) => update({ tags })} />
        <Field label="Status">
          <span className="check">
            <input type="checkbox" checked={post.draft} onChange={(e) => update({ draft: e.target.checked })} />
            draft (hidden on the published site)
          </span>
        </Field>
      </details>
    </div>
  );
}
