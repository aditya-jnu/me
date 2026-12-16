export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Prefix a site-relative path ("/uploads/x.png") with the deploy base path. */
export function asset(src: string): string {
  if (!src || !src.startsWith("/") || src.startsWith("//")) return src;
  return basePath + src;
}

/** Same as asset(), for every src/href inside rich-text HTML. */
export function withBasePath(html: string): string {
  if (!basePath) return html;
  return html.replace(/\b(src|href)="\/(?!\/)/g, `$1="${basePath}/`);
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = {}): string {
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
    ...opts,
  });
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function splitName(name: string): [string, string] {
  const [first, ...rest] = name.trim().split(/\s+/);
  return [first ?? "", rest.join(" ")];
}
