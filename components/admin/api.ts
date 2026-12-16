"use client";

import { useEffect, useState } from "react";

type Resource = "about" | "projects" | "posts";

async function parse<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error ?? `request failed (${res.status})`);
  return body as T;
}

export async function loadContent<T>(resource: Resource): Promise<T> {
  return parse<T>(await fetch(`/api/admin/${resource}`, { cache: "no-store" }));
}

export async function saveContent(resource: Resource, data: unknown): Promise<void> {
  await parse(
    await fetch(`/api/admin/${resource}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    }),
  );
  window.dispatchEvent(new Event("content-saved"));
}

export async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const { url } = await parse<{ url: string }>(await fetch("/api/admin/upload", { method: "POST", body: form }));
  return url;
}

export function newId(): string {
  return crypto.randomUUID().slice(0, 8);
}

/** Load a resource once and expose it as editable state. */
export function useContent<T>(resource: Resource) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadContent<T>(resource)
      .then(setData)
      .catch((e: Error) => setError(e.message));
  }, [resource]);

  return { data, setData, error };
}

export type SaveState = { kind: "idle" } | { kind: "saving" } | { kind: "saved" } | { kind: "error"; message: string };

/** Track save status and warn before leaving with unsaved edits. */
export function useSaver() {
  const [state, setState] = useState<SaveState>({ kind: "idle" });
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function run(task: () => Promise<void>) {
    setState({ kind: "saving" });
    try {
      await task();
      setDirty(false);
      setState({ kind: "saved" });
    } catch (e) {
      setState({ kind: "error", message: e instanceof Error ? e.message : String(e) });
    }
  }

  return { state, dirty, markDirty: () => setDirty(true), run };
}
