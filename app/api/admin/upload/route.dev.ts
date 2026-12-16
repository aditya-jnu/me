import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { slugify } from "@/lib/utils";

const ALLOWED = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif", ".svg"]);
const MAX_BYTES = 8 * 1024 * 1024;
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get("file");

  if (!(file instanceof File)) return NextResponse.json({ error: "no file" }, { status: 400 });

  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED.has(ext)) return NextResponse.json({ error: `unsupported file type ${ext}` }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "file is larger than 8 MB" }, { status: 400 });

  const base = slugify(path.basename(file.name, ext)) || "image";
  const name = `${Date.now().toString(36)}-${base}${ext}`;

  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));

  // Stored without the base path; the site adds it when rendering.
  return NextResponse.json({ url: `/uploads/${name}` });
}
