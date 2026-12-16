import Link from "next/link";
import PostList from "@/components/PostList";
import ProjectList from "@/components/ProjectList";
import { getAbout, getProjects, getVisiblePosts } from "@/lib/content";
import { asset, splitName, withBasePath } from "@/lib/utils";

export default function Home() {
  const about = getAbout();
  const [first, rest] = splitName(about.name);
  const posts = getVisiblePosts().slice(0, 3);
  const projects = getProjects().filter((p) => p.featured).slice(0, 4);

  return (
    <>
      <section className="intro">
        {about.avatar && <img className="avatar" src={asset(about.avatar)} alt={about.name} />}
        <h1 className="name">
          <b>{first}</b> {rest}
        </h1>
        {about.tagline && <p className="tagline">{about.tagline}</p>}
        {about.location && <p className="location">{about.location}</p>}
      </section>

      {about.bio && (
        <div className="prose section" dangerouslySetInnerHTML={{ __html: withBasePath(about.bio) }} />
      )}

      {about.interests.length > 0 && (
        <section className="section">
          <h2 className="section-title">interests</h2>
          <ul className="interests">
            {about.interests.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </section>
      )}

      {projects.length > 0 && (
        <section className="section">
          <h2 className="section-title">
            <Link href="/projects">selected projects</Link>
          </h2>
          <ProjectList projects={projects} showImages={false} />
          <Link className="more" href="/projects">
            all projects →
          </Link>
        </section>
      )}

      {posts.length > 0 && (
        <section className="section">
          <h2 className="section-title">
            <Link href="/blog">latest posts</Link>
          </h2>
          <PostList posts={posts} />
        </section>
      )}
    </>
  );
}
