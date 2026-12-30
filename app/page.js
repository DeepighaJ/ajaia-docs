"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const fmt = (d) => new Date(d).toLocaleString();

export default function Home() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [status, setStatus] = useState({ loading: true, error: "", needsUser: false });
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  async function load() {
    const res = await fetch("/api/documents");
    if (res.status === 401) return setStatus({ loading: false, error: "", needsUser: true });
    const body = await res.json();
    if (!res.ok) return setStatus({ loading: false, error: body.error, needsUser: false });
    setData(body);
    setStatus({ loading: false, error: "", needsUser: false });
  }
  useEffect(() => { load(); }, []);

  async function createDoc() {
    setBusy(true);
    const res = await fetch("/api/documents", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: "Untitled document" }) });
    const body = await res.json();
    setBusy(false);
    if (!res.ok) return setStatus((s) => ({ ...s, error: body.error }));
    router.push(`/docs/${body.document.id}`);
  }

  async function upload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: form });
    const body = await res.json();
    setBusy(false);
    e.target.value = "";
    if (!res.ok) return setStatus((s) => ({ ...s, error: body.error }));
    router.push(`/docs/${body.document.id}`);
  }

  if (status.loading) return <p>Loading…</p>;
  if (status.needsUser) {
    return (
      <div className="card">
        <h2>Welcome to Ajaia Docs</h2>
        <p>Choose a user in the top-right corner to start. Seeded users: <b>Alice</b>, <b>Bob</b> and <b>Carol</b>. Switch users to test sharing.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="actions">
        <button onClick={createDoc} disabled={busy}>+ New document</button>
        <button className="secondary" onClick={() => fileRef.current?.click()} disabled={busy}>⬆ Import file</button>
        <input ref={fileRef} type="file" accept=".txt,.md,.docx" hidden onChange={upload} />
        <span className="hint">Import supports .txt, .md and .docx (max 2 MB). The file becomes a new editable document.</span>
      </div>
      {status.error && <p className="error" role="alert">{status.error}</p>}

      <section>
        <h2>My documents</h2>
        {data.owned.length === 0 ? <p className="muted">No documents yet. Create one or import a file.</p> : (
          <ul className="doclist">
            {data.owned.map((d) => (
              <li key={d.id}><a href={`/docs/${d.id}`}>{d.title}</a><span className="badge owned">Owned</span><span className="muted">Edited {fmt(d.updated_at)}</span></li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2>Shared with me</h2>
        {data.shared.length === 0 ? <p className="muted">Nothing shared with you yet.</p> : (
          <ul className="doclist">
            {data.shared.map((d) => (
              <li key={d.id}><a href={`/docs/${d.id}`}>{d.title}</a><span className={`badge ${d.role}`}>Shared by {d.owner_name} · {d.role}</span><span className="muted">Edited {fmt(d.updated_at)}</span></li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
