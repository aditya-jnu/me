import Link from "next/link";
import Nav from "@/components/Nav";
import { getAbout } from "@/lib/content";
import { splitName } from "@/lib/utils";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const about = getAbout();
  const [first, rest] = splitName(about.name);
  const year = new Date().getFullYear();

  return (
    <div className="site">
      <header className="site-header">
        <Link href="/" className="brand">
          <b>{first}</b> {rest}
        </Link>
        <Nav />
      </header>

      <main className="content">{children}</main>

      <footer className="site-footer">
        <span>
          © {year} {about.name}
        </span>
        <nav aria-label="Elsewhere">
          {about.email && <a href={`mailto:${about.email}`}>email</a>}
          {about.links
            .filter((l) => l.url)
            .map((l) => (
              <a key={l.label + l.url} href={l.url} target="_blank" rel="noopener noreferrer">
                {l.label}
              </a>
            ))}
        </nav>
      </footer>
    </div>
  );
}
