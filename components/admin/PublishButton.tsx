"use client";

import { useCallback, useEffect, useState } from "react";

type Status = { changed: string[]; hasRemote: boolean; ahead: number } | { error: string };

export default function PublishButton() {
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/admin/publish", { cache: "no-store" });
    setStatus(await res.json());
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial load from the API
    refresh();
    window.addEventListener("content-saved", refresh);
    return () => window.removeEventListener("content-saved", refresh);
  }, [refresh]);

  if (!status) return null;
  if ("error" in status) {
    return (
      <span className="publish-note" title={status.error}>
        not a git repo
      </span>
    );
  }

  const pending = status.changed.length + status.ahead;

  async function publish() {
    if (!window.confirm("Commit content changes and push? GitHub Actions will rebuild the site.")) return;
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/publish", { method: "POST" });
      const body = await res.json();
      setMessage(res.ok ? body.log.join(" · ") : body.error);
    } finally {
      setBusy(false);
      refresh();
    }
  }

  return (
    <span className="publish">
      {message && <span className="publish-note">{message}</span>}
      <button type="button" className="btn primary" onClick={publish} disabled={busy || pending === 0}>
        {busy ? "publishing…" : pending === 0 ? "published" : `publish (${pending})`}
      </button>
    </span>
  );
}
