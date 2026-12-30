"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Editor from "@/components/Editor";
import SharePanel from "@/components/SharePanel";

const SAVE_DELAY_MS = 800;

export default function DocPage({ params }) {
  const { id } = params;
  const [doc, setDoc] = useState(null);
  const [role, setRole] = useState(null);
  const [shares, setShares] = useState([]);
  const [title, setTitle] = useState("");
  const [loadError, setLoadError] = useState("");
  const [saveState, setSaveState] = useState("saved"); // saved | saving | unsaved | error
  const [saveError, setSaveError] = useState("");
  const timer = useRef(null);
  const pending = useRef(null);

  useEffect(() => {
    fetch(`/api/documents/${id}`).then(async (res) => {
      const body = await res.json();
      if (!res.ok) return setLoadError(body.error || "Could not load document.");
      setDoc(body.document); setRole(body.role); setShares(body.shares); setTitle(body.document.title);
    }).catch(() => setLoadError("Network error while loading the document."));
  }, [id]);

  const save = useCallback(async (patch) => {
    setSaveState("saving");
    try {
      const res = await fetch(`/api/documents/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      setSaveState("saved"); setSaveError("");
      return true;
    } catch (e) {
      setSaveState("error"); setSaveError(e.message || "Save failed.");
      return false;
    }
  }, [id]);

  // Debounced autosave for content.
  const onContentChange = (html) => {
    pending.current = html;
    setSaveState("unsaved");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => save({ content: pending.current }), SAVE_DELAY_MS);
  };

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    const handler = (e) => { if (saveState === "unsaved" || saveState === "saving") { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [saveState]);

  async function commitTitle() {
    const t = title.trim();
    if (!t) { setTitle(doc.title); setSaveError("Title cannot be empty."); return; }
    if (t === doc.title) return;
    if (await save({ title: t })) setDoc({ ...doc, title: t });
  }

  if (loadError) return <div className="card"><p className="error">{loadError}</p><a href="/">← Back to documents</a></div>;
  if (!doc) return <p>Loading…</p>;
  const editable = role === "owner" || role === "editor";
  const label = { saved: "All changes saved", saving: "Saving…", unsaved: "Unsaved changes", error: "Save failed" }[saveState];

  return (
    <div>
      <a href="/" className="back">← All documents</a>
      <div className="doc-header">
        <input className="title-input" value={title} disabled={!editable} maxLength={200} aria-label="Document title"
          onChange={(e) => setTitle(e.target.value)} onBlur={commitTitle}
          onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />
        <span className={`save ${saveState}`} aria-live="polite">{editable ? label : "View only"}</span>
      </div>
      <p className="muted">
        {role === "owner" ? "You own this document." : `Shared with you by ${doc.owner_name} · ${role} access`}
      </p>
      {saveError && <p className="error" role="alert">{saveError}</p>}
      <div className="doc-layout">
        <Editor content={doc.content} editable={editable} onChange={onContentChange} />
        {role === "owner" && <SharePanel docId={id} shares={shares} onChange={setShares} />}
      </div>
    </div>
  );
}
