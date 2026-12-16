import { NextResponse } from "next/server";
import { isResource, readContent, writeContent, type Resource } from "@/lib/content";

type Ctx = { params: Promise<{ resource: string }> };

function validate(resource: Resource, data: unknown): string | null {
  if (resource === "about") {
    if (!data || typeof data !== "object" || Array.isArray(data)) return "about must be an object";
    const about = data as Record<string, unknown>;
    if (typeof about.name !== "string" || !about.name.trim()) return "name is required";
    return null;
  }

  if (!Array.isArray(data)) return `${resource} must be an array`;
  const items = data as Record<string, unknown>[];

  if (items.some((i) => typeof i?.id !== "string" || typeof i?.title !== "string" || !i.title.trim())) {
    return "every item needs an id and a title";
  }

  if (resource === "posts") {
    const slugs = new Set<string>();
    for (const post of items) {
      const slug = post.slug;
      if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
        return `invalid slug for "${post.title}" (use lowercase letters, numbers and dashes)`;
      }
      if (slugs.has(slug)) return `two posts use the slug "${slug}"`;
      slugs.add(slug);
      if (typeof post.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(post.date)) {
        return `invalid date for "${post.title}"`;
      }
    }
  }

  return null;
}

export async function GET(_req: Request, ctx: Ctx) {
  const { resource } = await ctx.params;
  if (!isResource(resource)) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(readContent(resource));
}

export async function PUT(req: Request, ctx: Ctx) {
  const { resource } = await ctx.params;
  if (!isResource(resource)) return NextResponse.json({ error: "not found" }, { status: 404 });

  let data: unknown;
  try {
    data = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }

  const error = validate(resource, data);
  if (error) return NextResponse.json({ error }, { status: 400 });

  writeContent(resource, data);
  return NextResponse.json({ ok: true });
}
