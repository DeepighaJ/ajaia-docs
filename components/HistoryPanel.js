"use client";
import { useEffect, useState } from "react";
import Editor from "@/components/Editor";

const fmt = (d) => new Date(d).toLocaleString();

// Lists version snapshots; preview renders through a read-only editor (schema-sanitized), restore is editor/owner only.
export default function HistoryPanel({ docId, canRestore, beforeRestore }) {
  const [versions, setVersions] = useState(null);
  const [preview, setPreview] = useState(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`/api/documents/${docId}/versions`).then(async (r) => {
      const body = await r.json();
      if (!r.ok) return setMsg(body.error);
      setVersions(body.versions);
    }).catch(() => setMsg("Could not load history."));
  }, [docId]);

  async function openPreview(v) {
    const r = await fetch(`/api/documents/${docId}/versions/${v.id}`);
    const body = await r.json();
    if (!r.ok) return setMsg(body.error);
    setPreview(body.version);
  }

  async function restore(v) {
    if (!window.confirm(`Restore the version from ${fmt(v.created_at)}? Your current content will be saved as a version first.`)) return;
    setBusy(true);
    await beforeRestore?.();
    const r = await fetch(`/api/documents/${docId}/versions/${v.id}`, { method: "POST" });
    const body = await r.json();
    setBusy(false);
    if (!r.ok) return setMsg(body.error);
    window.location.reload();
  }

  return (
    <aside className="history card">
      <h3>Version history</h3>
      <p className="muted">Snapshots are saved automatically while editing (at most every 2 minutes).</p>
      {msg && <p className="error">{msg}</p>}
      {versions === null ? (!msg && <p className="muted">Loading…</p>) : versions.length === 0 ? (
        <p className="muted">No versions yet. Edit the document to create one.</p>
      ) : (
        <ul className="versions">
          {versions.map((v) => (
            <li key={v.id} className={preview?.id === v.id ? "selected" : ""}>
              <div><b>{fmt(v.created_at)}</b><br /><span className="muted">{v.author}</span></div>
              <div className="version-actions">
                <button className="secondary small" onClick={() => openPreview(v)}>Preview</button>
                {canRestore && <button className="small" disabled={busy} onClick={() => restore(v)}>Restore</button>}
              </div>
            </li>
          ))}
        </ul>
      )}
      {preview && (
        <div className="preview">
          <div className="preview-head"><b>Preview · {fmt(preview.created_at)}</b><button className="link" onClick={() => setPreview(null)}>Close</button></div>
          <Editor key={preview.id} content={preview.content} editable={false} />
        </div>
      )}
    </aside>
  );
}
