"use client";

import { useState } from "react";
import type { Project } from "@/lib/types";
import { newId, saveContent, useContent, useSaver } from "./api";
import { Field, ImageField, SaveBar, TagsField, TextField } from "./fields";

function blankProject(): Project {
  return {
    id: newId(),
    title: "Untitled project",
    description: "",
    year: String(new Date().getFullYear()),
    tags: [],
    url: "",
    repo: "",
    image: "",
    featured: false,
  };
}

export default function ProjectsEditor() {
  const { data: projects, setData, error } = useContent<Project[]>("projects");
  const [openId, setOpenId] = useState<string | null>(null);
  const saver = useSaver();

  if (error) return <p className="field-error">{error}</p>;
  if (!projects) return <p className="muted">loading…</p>;

  function change(next: Project[]) {
    setData(next);
    saver.markDirty();
  }

  function update(id: string, patch: Partial<Project>) {
    change(projects!.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  function move(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= projects!.length) return;
    const next = [...projects!];
    [next[index], next[target]] = [next[target], next[index]];
    change(next);
  }

  function add() {
    const project = blankProject();
    change([project, ...projects!]);
    setOpenId(project.id);
  }

  function remove(p: Project) {
    if (!window.confirm(`Delete "${p.title}"?`)) return;
    change(projects!.filter((x) => x.id !== p.id));
  }

  return (
    <div className="editor">
      <div className="editor-head">
        <h1>projects</h1>
        <SaveBar state={saver.state} dirty={saver.dirty} onSave={() => saver.run(() => saveContent("projects", projects))}>
          <button type="button" className="btn" onClick={add}>
            + new project
          </button>
        </SaveBar>
      </div>
      <p className="muted">Order here is the order on the site. Starred projects also appear on the home page.</p>

      {projects.length === 0 && <p className="muted">No projects yet.</p>}

      <ul className="item-list">
        {projects.map((p, i) => {
          const open = openId === p.id;
          return (
            <li key={p.id} className={`item${open ? " open" : ""}`}>
              <div className="item-row">
                <button
                  type="button"
                  className={`star${p.featured ? " on" : ""}`}
                  title={p.featured ? "Featured on home page" : "Not featured"}
                  aria-label="Toggle featured"
                  aria-pressed={p.featured}
                  onClick={() => update(p.id, { featured: !p.featured })}
                >
                  {p.featured ? "★" : "☆"}
                </button>
                <button type="button" className="item-title" onClick={() => setOpenId(open ? null : p.id)}>
                  {p.title || "Untitled"} <span className="muted">{p.year}</span>
                </button>
                <div className="row">
                  <button type="button" className="btn ghost" aria-label="Move up" onClick={() => move(i, -1)} disabled={i === 0}>
                    ↑
                  </button>
                  <button
                    type="button"
                    className="btn ghost"
                    aria-label="Move down"
                    onClick={() => move(i, 1)}
                    disabled={i === projects.length - 1}
                  >
                    ↓
                  </button>
                  <button type="button" className="btn" onClick={() => setOpenId(open ? null : p.id)}>
                    {open ? "close" : "edit"}
                  </button>
                  <button type="button" className="btn danger" onClick={() => remove(p)}>
                    delete
                  </button>
                </div>
              </div>

              {open && (
                <div className="item-form">
                  <div className="grid-2">
                    <TextField label="Title" value={p.title} onChange={(title) => update(p.id, { title })} />
                    <TextField label="Year" value={p.year} onChange={(year) => update(p.id, { year })} />
                  </div>
                  <TextField
                    label="Description"
                    multiline
                    value={p.description}
                    onChange={(description) => update(p.id, { description })}
                  />
                  <div className="grid-2">
                    <TextField label="Live URL" value={p.url} placeholder="https://…" onChange={(url) => update(p.id, { url })} />
                    <TextField label="Repo URL" value={p.repo} placeholder="https://github.com/…" onChange={(repo) => update(p.id, { repo })} />
                  </div>
                  <TagsField label="Tags" value={p.tags} onChange={(tags) => update(p.id, { tags })} />
                  <ImageField label="Thumbnail" value={p.image} onChange={(image) => update(p.id, { image })} />
                  <Field label="Featured">
                    <span className="check">
                      <input type="checkbox" checked={p.featured} onChange={(e) => update(p.id, { featured: e.target.checked })} />
                      show on home page
                    </span>
                  </Field>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
