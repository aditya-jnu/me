import fs from "node:fs";
import path from "node:path";
import type { About, Post, Project } from "./types";

const CONTENT_DIR = path.join(process.cwd(), "content");

export const RESOURCES = {
  about: "about.json",
  projects: "projects.json",
  posts: "posts.json",
} as const;

export type Resource = keyof typeof RESOURCES;

export function isResource(value: string): value is Resource {
  return Object.hasOwn(RESOURCES, value);
}

export function readContent(resource: Resource): unknown {
  const file = path.join(CONTENT_DIR, RESOURCES[resource]);
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

/** Atomic write so a crash mid-save never leaves half a JSON file. */
export function writeContent(resource: Resource, data: unknown) {
  const file = path.join(CONTENT_DIR, RESOURCES[resource]);
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + "\n");
  fs.renameSync(tmp, file);
}

export const getAbout = () => readContent("about") as About;

export const getProjects = () => readContent("projects") as Project[];

export function getAllPosts(): Post[] {
  return (readContent("posts") as Post[]).sort((a, b) => b.date.localeCompare(a.date));
}

/** Drafts are visible while running `next dev` so you can preview them. */
export function getVisiblePosts(): Post[] {
  const all = getAllPosts();
  return process.env.NODE_ENV === "development" ? all : all.filter((p) => !p.draft);
}

export function getPost(slug: string): Post | undefined {
  return getVisiblePosts().find((p) => p.slug === slug);
}
