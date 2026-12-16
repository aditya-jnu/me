"use client";

import { useRef, useState } from "react";
import { uploadImage, type SaveState } from "./api";

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  );
}

export function TextField({
  label,
  hint,
  value,
  onChange,
  multiline,
  ...rest
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  return (
    <Field label={label} hint={hint}>
      {multiline ? (
        <textarea value={value} rows={3} onChange={(e) => onChange(e.target.value)} placeholder={rest.placeholder} />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
      )}
    </Field>
  );
}

/** Comma-separated tags. Keeps its own text so typing "a, " is not reformatted mid-word. */
export function TagsField({ label, value, onChange }: { label: string; value: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState(value.join(", "));
  return (
    <Field label={label} hint="Separate with commas">
      <input
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          onChange(
            e.target.value
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean),
          );
        }}
      />
    </Field>
  );
}

export function ImageField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      onChange(await uploadImage(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="image-field">
        {value ? <img src={value} alt="" className="image-preview" /> : <div className="image-preview empty-preview">no image</div>}
        <div className="image-actions">
          <input value={value} onChange={(e) => onChange(e.target.value)} placeholder="/uploads/… or https://…" />
          <div className="row">
            <button type="button" className="btn" onClick={() => input.current?.click()} disabled={busy}>
              {busy ? "uploading…" : "upload"}
            </button>
            {value && (
              <button type="button" className="btn ghost" onClick={() => onChange("")}>
                remove
              </button>
            )}
          </div>
          {error && <span className="field-error">{error}</span>}
        </div>
        <input ref={input} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
      </div>
    </div>
  );
}

export function SaveBar({
  state,
  dirty,
  onSave,
  children,
}: {
  state: SaveState;
  dirty: boolean;
  onSave: () => void;
  children?: React.ReactNode;
}) {
  const label =
    state.kind === "saving" ? "saving…" : dirty ? "unsaved changes" : state.kind === "saved" ? "saved" : "";
  return (
    <div className="save-bar">
      <div className="save-status">
        {state.kind === "error" ? <span className="field-error">{state.message}</span> : <span className={dirty ? "dirty" : ""}>{label}</span>}
      </div>
      <div className="row">
        {children}
        <button type="button" className="btn primary" onClick={onSave} disabled={state.kind === "saving"}>
          save
        </button>
      </div>
    </div>
  );
}
