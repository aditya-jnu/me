import Link from "next/link";
import type { Post } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export default function PostList({
  posts,
  showExcerpt = false,
  dateFormat,
}: {
  posts: Post[];
  showExcerpt?: boolean;
  dateFormat?: Intl.DateTimeFormatOptions;
}) {
  return (
    <ul className="post-list">
      {posts.map((post) => (
        <li key={post.id} className="post-row">
          <time dateTime={post.date}>{formatDate(post.date, dateFormat)}</time>
          <div>
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            {post.draft && <span className="badge">draft</span>}
            {showExcerpt && post.excerpt && <span className="excerpt">{post.excerpt}</span>}
          </div>
        </li>
      ))}
    </ul>
  );
}
