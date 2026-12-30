"use client";
import { useEffect, useState } from "react";

export default function SharePanel({ docId, shares, onChange }) {
  const [users, setUsers] = useState([]);
  const [me, setMe] = useState(null);
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState("editor");
  const [msg, setMsg] = useState({ text: "", error: false });

  useEffect(() => {
    Promise.all([fetch("/api/users").then((r) => r.json()), fetch("/api/session").then((r) => r.json())])
      .then(([u, s]) => { setUsers(u.users); setMe(s.user); });
  }, []);

  async function call(method, payload) {
    const res = await fetch(`/api/documents/${docId}/share`, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const body = await res.json();
    if (!res.ok) { setMsg({ text: body.error, error: true }); return; }
    onChange(body.shares);
    setMsg({ text: method === "POST" ? "Access updated." : "Access removed.", error: false });
    setUserId("");
  }

  const candidates = users.filter((u) => u.id !== me?.id);

  return (
    <aside className="share card">
      <h3>Share</h3>
      <div className="share-form">
        <select value={userId} onChange={(e) => setUserId(e.target.value)} aria-label="User to share with">
          <option value="">Choose a person…</option>
          {candidates.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
        </select>
        <select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Access level">
          <option value="editor">Can edit</option>
          <option value="viewer">Can view</option>
        </select>
        <button onClick={() => call("POST", { userId, role })} disabled={!userId}>Share</button>
      </div>
      {msg.text && <p className={msg.error ? "error" : "ok"}>{msg.text}</p>}
      <h4>People with access</h4>
      <ul className="people">
        <li><b>{me?.name}</b> <span className="badge owned">Owner</span></li>
        {shares.map((s) => (
          <li key={s.user_id}>
            {s.name} <span className={`badge ${s.role}`}>{s.role}</span>
            <button className="link" onClick={() => call("DELETE", { userId: s.user_id })}>Remove</button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
