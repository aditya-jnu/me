import type { Metadata } from "next";
import PostList from "@/components/PostList";
import { getVisiblePosts } from "@/lib/content";
import type { Post } from "@/lib/types";

export const metadata: Metadata = { title: "blog" };

export default function BlogPage() {
  const byYear = new Map<string, Post[]>();
  for (const post of getVisiblePosts()) {
    const year = post.date.slice(0, 4);
    byYear.set(year, [...(byYear.get(year) ?? []), post]);
  }

  return (
    <>
      <h1 className="page-title">blog</h1>
      <p className="page-lede">Notes on what I&apos;m building and learning.</p>
      {byYear.size === 0 && <p className="empty">No posts yet.</p>}
      {[...byYear].map(([year, posts]) => (
        <section key={year} className="year-group">
          <h2>{year}</h2>
          <PostList posts={posts} showExcerpt dateFormat={{ year: undefined }} />
        </section>
      ))}
    </>
  );
}
