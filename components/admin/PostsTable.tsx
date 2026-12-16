"use client";

import Link from "next/link";
import type { Post } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { saveContent, useContent } from "./api";

export default function PostsTable() {
  const { data, setData, error } = useContent<Post[]>("posts");

  if (error) return <p className="field-error">{error}</p>;
  if (!data) return <p className="muted">loading…</p>;

  const posts = [...data].sort((a, b) => b.date.localeCompare(a.date));

  async function remove(post: Post) {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    const next = data!.filter((p) => p.id !== post.id);
    try {
      await saveContent("posts", next);
      setData(next);
    } catch (e) {
      window.alert(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <div className="editor">
      <div className="editor-head">
        <h1>blog</h1>
        <Link className="btn primary" href="/admin/blog/new">
          + new post
        </Link>
      </div>

      {posts.length === 0 && <p className="muted">No posts yet. Write your first one.</p>}

      <ul className="item-list">
        {posts.map((post) => (
          <li key={post.id} className="item">
            <div className="item-row">
              <time className="muted mono">{formatDate(post.date)}</time>
              <Link className="item-title" href={`/admin/blog/${post.id}`}>
                {post.title}
                {post.draft && <span className="badge">draft</span>}
              </Link>
              <div className="row">
                <a className="btn ghost" href={`/blog/${post.slug}`} target="_blank" rel="noreferrer">
                  view ↗
                </a>
                <Link className="btn" href={`/admin/blog/${post.id}`}>
                  edit
                </Link>
                <button type="button" className="btn danger" onClick={() => remove(post)}>
                  delete
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
