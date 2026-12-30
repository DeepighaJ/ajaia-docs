"use client";
import { useEffect, useState } from "react";
import { timeAgo } from "@/lib/activity";

const ICONS = { created: "✨", imported: "⬆", viewed: "👁", edited: "✏️", renamed: "🔤", shared: "🔗", unshared: "🚫", restored: "↩" };

export default function ActivityPanel({ docId }) {
  const [items, setItems] = useState(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch(`/api/documents/${docId}/activity`).then(async (r) => {
      const body = await r.json();
      if (!r.ok) return setMsg(body.error);
      setItems(body.activity);
    }).catch(() => setMsg("Could not load activity."));
  }, [docId]);

  return (
    <aside className="activity card">
      <h3>Activity</h3>
      <p className="muted">Who created, viewed, edited or shared this document. Repeated views and edits are grouped.</p>
      {msg && <p className="error">{msg}</p>}
      {items === null && !msg ? <p className="muted">Loading…</p> : items?.length === 0 ? <p className="muted">No activity yet.</p> : (
        <ul className="activity-list">
          {items?.map((a) => (
            <li key={a.id}>
              <span className="icon" aria-hidden>{ICONS[a.action] || "•"}</span>
              <span>{a.text}<br /><span className="muted" title={new Date(a.created_at).toLocaleString()}>{timeAgo(a.created_at)}</span></span>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
