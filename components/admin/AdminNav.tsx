"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "about" },
  { href: "/admin/projects", label: "projects" },
  { href: "/admin/blog", label: "blog" },
];

export default function AdminNav() {
  const pathname = usePathname().replace(/\/$/, "");
  return (
    <nav className="admin-nav">
      {ITEMS.map(({ href, label }) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
