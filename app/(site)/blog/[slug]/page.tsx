import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, getVisiblePosts } from "@/lib/content";
import { formatDate, withBasePath } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  const posts = getVisiblePosts();
  // A static export needs at least one path; with no posts this one renders an empty page.
  return posts.length > 0 ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "no-posts" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  return post ? { title: post.title, description: post.excerpt } : {};
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);

  if (!post) {
    if (slug === "no-posts") return <p className="empty">No posts yet.</p>;
    notFound();
  }

  return (
    <article>
      <Link className="back" href="/blog">
        ← all posts
      </Link>
      <header className="post-header">
        <h1 className="page-title">
          {post.title}
          {post.draft && <span className="badge">draft</span>}
        </h1>
        <div className="meta">
          <time dateTime={post.date}>{formatDate(post.date, { month: "long" })}</time>
          {post.tags.length > 0 && (
            <span className="tags">
              {post.tags.map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
            </span>
          )}
        </div>
      </header>
      <div className="prose" dangerouslySetInnerHTML={{ __html: withBasePath(post.content) }} />
    </article>
  );
}
