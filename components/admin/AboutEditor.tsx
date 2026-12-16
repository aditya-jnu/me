"use client";

import type { About, SocialLink } from "@/lib/types";
import { saveContent, useContent, useSaver } from "./api";
import { Field, ImageField, SaveBar, TextField } from "./fields";
import RichEditor from "./RichEditor";

export default function AboutEditor() {
  const { data: about, setData, error } = useContent<About>("about");
  const saver = useSaver();

  if (error) return <p className="field-error">{error}</p>;
  if (!about) return <p className="muted">loading…</p>;

  function update(patch: Partial<About>) {
    setData((prev) => (prev ? { ...prev, ...patch } : prev));
    saver.markDirty();
  }

  function updateLink(index: number, patch: Partial<SocialLink>) {
    update({ links: about!.links.map((l, i) => (i === index ? { ...l, ...patch } : l)) });
  }

  return (
    <div className="editor">
      <div className="editor-head">
        <h1>about</h1>
        <SaveBar state={saver.state} dirty={saver.dirty} onSave={() => saver.run(() => saveContent("about", about))} />
      </div>

      <div className="grid-2">
        <TextField label="Name" value={about.name} onChange={(name) => update({ name })} />
        <TextField label="Location" value={about.location} onChange={(location) => update({ location })} />
      </div>
      <TextField
        label="Tagline"
        hint="One line under your name. Separate parts with ·"
        value={about.tagline}
        onChange={(tagline) => update({ tagline })}
      />
      <TextField label="Email" type="email" value={about.email} onChange={(email) => update({ email })} />
      <ImageField label="Photo" value={about.avatar} onChange={(avatar) => update({ avatar })} />

      <Field label="Bio">
        <RichEditor value={about.bio} onChange={(bio) => update({ bio })} placeholder="Tell people who you are…" />
      </Field>

      <Field label="Interests" hint="One per line">
        <textarea
          rows={4}
          value={about.interests.join("\n")}
          onChange={(e) => update({ interests: e.target.value.split("\n") })}
          onBlur={() => update({ interests: about.interests.map((i) => i.trim()).filter(Boolean) })}
        />
      </Field>

      <div className="field">
        <span className="field-label">Links</span>
        <div className="link-rows">
          {about.links.map((link, i) => (
            <div key={i} className="link-row">
              <input value={link.label} placeholder="label" onChange={(e) => updateLink(i, { label: e.target.value })} />
              <input value={link.url} placeholder="https://…" onChange={(e) => updateLink(i, { url: e.target.value })} />
              <button
                type="button"
                className="btn ghost"
                aria-label="Remove link"
                onClick={() => update({ links: about.links.filter((_, j) => j !== i) })}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <button type="button" className="btn" onClick={() => update({ links: [...about.links, { label: "", url: "" }] })}>
          + add link
        </button>
      </div>
    </div>
  );
}
