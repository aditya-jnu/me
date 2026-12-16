"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle";

const ITEMS = [
  { href: "/", label: "about" },
  { href: "/projects", label: "projects" },
  { href: "/blog", label: "blog" },
];

export default function Nav() {
  const pathname = usePathname().replace(/\/$/, "") || "/";

  return (
    <nav className="nav" aria-label="Main">
      {ITEMS.map(({ href, label }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}>
            {label}
          </Link>
        );
      })}
      <ThemeToggle />
    </nav>
  );
}
